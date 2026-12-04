"use client";
/**
 * Partner Portal data access (D99). Every write is an RPC from migration 0020; the database checks the caller's
 * partner access, contact verification and the page-complete rule. Reads go through RLS.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import { cleanContent, PartnerContentSchema, type PartnerContent } from "./content";
import { EXPERIENCES } from "@/experiences/registry";

export class PartnerError extends Error {}
const fail = (e: { message: string } | null) => { if (e) throw new PartnerError(e.message); };

export interface ContactStatus { email_confirmed: boolean; phone_confirmed: boolean; phone_required: boolean; verified: boolean }
export interface PartnerListing { establishment_id: string; name: string; address: string; role: "owner" | "manager"; has_draft: boolean; published_at: string | null; hidden: boolean; experiences: string[];
  /** 0022 (D101): when the branch's one draft was last saved, and whether by the caller. */
  draft_updated_at: string | null; draft_by_me: boolean }
/** D101: a branch has unpublished changes when its draft was saved after the last publish. */
export const hasUnpublished = (l: Pick<PartnerListing, "draft_updated_at" | "published_at">) =>
  Boolean(l.draft_updated_at && (!l.published_at || l.draft_updated_at > l.published_at));
export interface Draft { content: PartnerContent; updated_at: string; updated_by: string | null }
export interface ListingSummary { id: string; name: string; address: string; neighbourhood: string; venue_type: string; is_sample?: boolean }
export interface Invitation { status: "valid" | "invalid" | "revoked" | "used" | "expired"; establishment_id?: string; establishment_name?: string; role?: string; expires_at?: string; email_matches?: boolean; email_hint?: string }
/** D100: what the requester filled in so K's can call or email them back. Name + phone are required; the rest optional. */
export interface RequestDetails { full_name: string; contact_phone: string; contact_email?: string; call_time?: string; mst?: string; licence_name?: string; shop_link?: string; note?: string }
export const REQUEST_CHECKS = ["contacted", "own_channel", "mst_match", "name_match"] as const;
export type RequestCheck = (typeof REQUEST_CHECKS)[number];
export interface InvitationRequest {
  id: string; establishment_id: string; requester_id: string; role: string; status: "new" | "invited" | "declined" | "cancelled"; decline_reason: string | null; created_at: string; decided_at: string | null;
  full_name: string | null; contact_phone: string | null; contact_email: string | null; call_time: string | null; mst: string | null; licence_name: string | null; shop_link: string | null; note: string | null; checks: RequestCheck[] | null;
}
/** 0026 (S6-04): "My business isn't listed" — the business as the person describes it + how to reach them (D100 fields). */
export interface BusinessDetails extends RequestDetails { business_name: string; address: string; area?: string; experience_id?: string; maps_link?: string; business_phone?: string; role?: "owner" | "manager" }
export interface BusinessSubmission extends Omit<InvitationRequest, "establishment_id" | "status"> {
  status: "new" | "listed" | "declined" | "cancelled"; establishment_id: string | null;
  business_name: string; address: string; area: string | null; experience_id: string; maps_link: string | null; business_phone: string | null; possible_duplicates: string[];
}
export interface DuplicateHit { id: string; name: string; address: string }
export interface PartnerNotification { id: string; establishment_id: string | null; kind: string; payload: Record<string, unknown>; created_at: string; read_at: string | null }
export interface Transfer { id: string; establishment_id: string; from_user: string; new_owner_email: string; reason: string | null; status: "pending" | "invited" | "declined" | "cancelled" | "completed"; decision_reason: string | null; created_at: string }
export interface Dispute { id: string; establishment_id: string; claimant_id: string; role: string; evidence: string; status: "open" | "more-evidence" | "claimant" | "current-owner"; decision_reason: string | null; created_at: string }
export interface Publication { establishment_id: string; content: PartnerContent; published_at: string; hidden: boolean }
export interface HistoryRow { id: string; establishment_id: string; action: "publish" | "remove-update" | "hide" | "unhide" | "remove-photo"; content: PartnerContent | null; actor: string | null; reason: string | null; created_at: string }
export interface InvitationRow { id: string; establishment_id: string; email: string; role: string; created_at: string; expires_at: string; accepted_at: string | null; revoked_at: string | null; request_id: string | null; transfer_id: string | null }

// ------------------------------------------------------------ owner side
export async function contactStatus(sb: SupabaseClient): Promise<ContactStatus> {
  const { data, error } = await sb.rpc("my_contact_status"); fail(error);
  return data as ContactStatus;
}
export async function myListings(sb: SupabaseClient): Promise<PartnerListing[]> {
  const { data, error } = await sb.rpc("my_partner_listings"); fail(error);
  return (data ?? []) as PartnerListing[];
}
export async function getListing(sb: SupabaseClient, id: string): Promise<(ListingSummary & { opening_hours: unknown; contact: { phone?: string; website?: string } | null; sport: boolean; experiences: string[] }) | null> {
  const { data, error } = await sb.from("restaurants").select("id,name,address,neighbourhood,venue_type,is_sample,opening_hours,contact").eq("id", id).maybeSingle(); fail(error);
  if (!data) return null;
  const { data: tags } = await sb.from("establishment_experiences").select("experience_id").eq("establishment_id", id);
  const experiences = (tags ?? []).map((t) => t.experience_id as string);
  return { ...(data as ListingSummary & { opening_hours: unknown; contact: { phone?: string; website?: string } | null }), sport: experiences.includes("sport"), experiences };
}
/** Flow 1 step 6–7: find the business. Sample venues are never claimable. */
export async function searchListings(sb: SupabaseClient, q: string): Promise<ListingSummary[]> {
  const term = q.trim().replace(/[%_,()]/g, " ");
  if (term.length < 2) return [];
  const { data, error } = await sb.from("restaurants").select("id,name,address,neighbourhood,venue_type").eq("is_sample", false)
    .or(`name.ilike.%${term}%,address.ilike.%${term}%`).order("name").limit(12); fail(error);
  return (data ?? []) as ListingSummary[];
}
/** D108: K's dish catalogue (Food) — find a dish to link an owner's menu item to. Rejected dishes are hidden by RLS. */
export interface DishHit { id: string; name_vi: string; name_en: string; family: string | null }
export async function searchDishes(sb: SupabaseClient, q: string): Promise<DishHit[]> {
  const term = q.trim().replace(/[%_,()]/g, " ");
  if (term.length < 2) return [];
  const { data, error } = await sb.from("dishes").select("id,name_vi,name_en,family").or(`name_vi.ilike.%${term}%,name_en.ilike.%${term}%`).order("name_vi").limit(10); fail(error);
  return (data ?? []) as DishHit[];
}
export async function dishNames(sb: SupabaseClient, ids: string[]): Promise<Map<string, string>> {
  if (!ids.length) return new Map();
  const { data, error } = await sb.from("dishes").select("id,name_vi").in("id", [...new Set(ids)]); fail(error);
  return new Map(((data ?? []) as { id: string; name_vi: string }[]).map((d) => [d.id, d.name_vi]));
}
export async function listingHasOwner(sb: SupabaseClient, id: string): Promise<boolean> {
  const { data, error } = await sb.rpc("listing_has_owner", { est: id }); fail(error);
  return Boolean(data);
}
export async function requestInvitation(sb: SupabaseClient, id: string, role: "owner" | "manager", details: RequestDetails): Promise<string> {
  const clean = trimmed(details);
  const { data, error } = await sb.rpc("request_partner_invitation", { est: id, req_role: role, details: clean }); fail(error);
  return data as string;
}
export async function myRequests(sb: SupabaseClient, userId: string): Promise<InvitationRequest[]> {
  const { data, error } = await sb.from("partner_invitation_requests").select("*").eq("requester_id", userId).order("created_at", { ascending: false }).limit(20); fail(error);
  return (data ?? []) as InvitationRequest[];
}
const trimmed = (o: object) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === "string" ? v.trim() : v]).filter(([, v]) => v));
/** S6-04: submit a business that is not listed. Returns the listings that look like the same place (submitting anyway is allowed). */
export async function submitBusiness(sb: SupabaseClient, details: BusinessDetails): Promise<{ id: string; possible_duplicates: DuplicateHit[] }> {
  const { data, error } = await sb.rpc("submit_partner_business", { details: trimmed(details) }); fail(error);
  return data as { id: string; possible_duplicates: DuplicateHit[] };
}
export async function mySubmissions(sb: SupabaseClient, userId: string): Promise<BusinessSubmission[]> {
  const { data, error } = await sb.from("partner_business_submissions").select("*").eq("requester_id", userId).order("created_at", { ascending: false }).limit(20); fail(error);
  return (data ?? []) as BusinessSubmission[];
}
export async function cancelSubmission(sb: SupabaseClient, id: string) {
  const { error } = await sb.rpc("cancel_partner_business", { sub: id }); fail(error);
}
export async function peekInvitation(sb: SupabaseClient, token: string): Promise<Invitation> {
  const { data, error } = await sb.rpc("peek_partner_invitation", { token }); fail(error);
  return data as Invitation;
}
export async function acceptInvitation(sb: SupabaseClient, token: string): Promise<string> {
  const { data, error } = await sb.rpc("accept_partner_invitation", { token }); fail(error);
  return data as string;
}
// ------------------------------------------------------------ team (0023, D102)
export interface TeamMember { user_id: string; email: string; role: "owner" | "manager"; since: string; is_me: boolean }
export interface TeamInvite { id: string; email: string; created_at: string; expires_at: string }
export async function getTeam(sb: SupabaseClient, id: string): Promise<{ members: TeamMember[]; invites: TeamInvite[] }> {
  const { data, error } = await sb.rpc("partner_team", { est: id }); fail(error);
  return data as { members: TeamMember[]; invites: TeamInvite[] };
}
/** Owner only. Returns the one-time invitation token (single use, 7 days, only for that email). */
export async function inviteManager(sb: SupabaseClient, id: string, email: string): Promise<string> {
  const { data, error } = await sb.rpc("invite_partner_manager", { est: id, invite_email: email }); fail(error);
  return data as string;
}
export async function removeManager(sb: SupabaseClient, id: string, userId: string) {
  const { error } = await sb.rpc("remove_partner_manager", { est: id, member: userId }); fail(error);
}
export async function revokeManagerInvite(sb: SupabaseClient, inviteId: string) {
  const { error } = await sb.rpc("revoke_partner_manager_invite", { inv: inviteId }); fail(error);
}
export async function getDraft(sb: SupabaseClient, id: string): Promise<Draft | null> {
  const { data, error } = await sb.from("partner_drafts").select("content,updated_at,updated_by").eq("establishment_id", id).maybeSingle(); fail(error);
  return (data as Draft) ?? null;
}
export async function saveDraft(sb: SupabaseClient, id: string, content: PartnerContent): Promise<void> {
  const clean = PartnerContentSchema.parse(cleanContent(content));
  const { error } = await sb.from("partner_drafts").upsert({ establishment_id: id, content: clean }, { onConflict: "establishment_id" }); fail(error);
}
/** D184: partner photos live in the public `partner-media` bucket, under the branch's own folder (RLS: its team only). */
export const PARTNER_MEDIA_BUCKET = "partner-media";
const PHOTO_EXT: Record<string, "jpg" | "png" | "webp"> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
export const PARTNER_PHOTO_MAX_BYTES = 5 * 1024 * 1024;
export async function uploadPartnerPhoto(sb: SupabaseClient, id: string, file: File): Promise<string> {
  const ext = PHOTO_EXT[file.type];
  if (!ext) throw new Error("partner_refused:photo_type");
  if (file.size > PARTNER_PHOTO_MAX_BYTES) throw new Error("partner_refused:photo_too_big");
  const path = `${id}/${crypto.randomUUID().replace(/-/g, "").slice(0, 24)}.${ext}`;
  const { error } = await sb.storage.from(PARTNER_MEDIA_BUCKET).upload(path, file, { contentType: file.type, upsert: false }); fail(error);
  return path;
}
/** Public URL of a partner photo (the bucket is public; the path is validated by the schema and the database). */
export const partnerPhotoUrl = (sb: SupabaseClient | null, path: string) =>
  sb ? sb.storage.from(PARTNER_MEDIA_BUCKET).getPublicUrl(path).data.publicUrl : "";
export async function publish(sb: SupabaseClient, id: string): Promise<{ published_at: string; name_or_address_changed: boolean }> {
  const { data, error } = await sb.rpc("publish_partner_page", { est: id }); fail(error);
  return data as { published_at: string; name_or_address_changed: boolean };
}
export async function getPublication(sb: SupabaseClient, id: string): Promise<Publication | null> {
  const { data, error } = await sb.from("partner_publications").select("establishment_id,content,published_at,hidden").eq("establishment_id", id).maybeSingle(); fail(error);
  return (data as Publication) ?? null;
}
export async function myNotifications(sb: SupabaseClient): Promise<PartnerNotification[]> {
  const { data, error } = await sb.from("partner_notifications").select("id,establishment_id,kind,payload,created_at,read_at").order("created_at", { ascending: false }).limit(30); fail(error);
  return (data ?? []) as PartnerNotification[];
}
export async function markNotificationRead(sb: SupabaseClient, id: string): Promise<void> {
  const { error } = await sb.from("partner_notifications").update({ read_at: new Date().toISOString() }).eq("id", id); fail(error);
}
export async function requestTransfer(sb: SupabaseClient, id: string, email: string, reason: string): Promise<string> {
  const { data, error } = await sb.rpc("request_partner_transfer", { est: id, new_email: email, why: reason }); fail(error);
  return data as string;
}
export async function cancelTransfer(sb: SupabaseClient, transferId: string): Promise<void> {
  const { error } = await sb.rpc("cancel_partner_transfer", { tid: transferId }); fail(error);
}
export async function listingTransfers(sb: SupabaseClient, id: string): Promise<Transfer[]> {
  const { data, error } = await sb.from("partner_transfers").select("*").eq("establishment_id", id).order("created_at", { ascending: false }).limit(10); fail(error);
  return (data ?? []) as Transfer[];
}
export async function openDispute(sb: SupabaseClient, id: string, role: "owner" | "manager", evidence: string): Promise<string> {
  const { data, error } = await sb.rpc("open_partner_dispute", { est: id, claim_role: role, evidence_text: evidence }); fail(error);
  return data as string;
}
export async function addDisputeEvidence(sb: SupabaseClient, disputeId: string, evidence: string): Promise<void> {
  const { error } = await sb.rpc("add_partner_dispute_evidence", { did: disputeId, evidence_text: evidence }); fail(error);
}
/**
 * D201 (PARTNER-06, migration 0041): evidence files for a dispute, in the private `partner-evidence` bucket under
 * `<dispute id>/…`. RLS: only the claimant adds / removes (while open or more evidence is asked, ≤ 6 files); the
 * claimant and K's staff read (short-lived signed links); never the current owner or the public.
 */
export const PARTNER_EVIDENCE_BUCKET = "partner-evidence";
export const EVIDENCE_MAX_FILES = 6;
const EVIDENCE_EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "application/pdf": "pdf" };
export interface EvidenceFile { path: string; name: string; size: number | null }
export async function uploadDisputeEvidence(sb: SupabaseClient, disputeId: string, file: File): Promise<string> {
  const ext = EVIDENCE_EXT[file.type];
  if (!ext) throw new Error("partner_refused:evidence_type");
  if (file.size > PARTNER_PHOTO_MAX_BYTES) throw new Error("partner_refused:photo_too_big");
  const path = `${disputeId}/${crypto.randomUUID().replace(/-/g, "").slice(0, 24)}.${ext}`;
  const { error } = await sb.storage.from(PARTNER_EVIDENCE_BUCKET).upload(path, file, { contentType: file.type, upsert: false }); fail(error);
  return path;
}
export async function listDisputeEvidence(sb: SupabaseClient, disputeId: string): Promise<EvidenceFile[]> {
  const { data, error } = await sb.storage.from(PARTNER_EVIDENCE_BUCKET).list(disputeId, { limit: 20, sortBy: { column: "created_at", order: "asc" } }); fail(error);
  return (data ?? []).filter((f) => f.name && !f.name.startsWith(".")).map((f) => ({ path: `${disputeId}/${f.name}`, name: f.name, size: (f.metadata as { size?: number } | null)?.size ?? null }));
}
/** A 10-minute link to one evidence file (private bucket). */
export async function disputeEvidenceUrl(sb: SupabaseClient, path: string): Promise<string> {
  const { data, error } = await sb.storage.from(PARTNER_EVIDENCE_BUCKET).createSignedUrl(path, 600); fail(error);
  return data?.signedUrl ?? "";
}
export async function removeDisputeEvidence(sb: SupabaseClient, path: string): Promise<void> {
  const { error } = await sb.storage.from(PARTNER_EVIDENCE_BUCKET).remove([path]); fail(error);
}
export async function myDisputes(sb: SupabaseClient, userId: string): Promise<Dispute[]> {
  const { data, error } = await sb.from("partner_disputes").select("*").eq("claimant_id", userId).order("created_at", { ascending: false }).limit(20); fail(error);
  return (data ?? []) as Dispute[];
}

// ------------------------------------------------------------ admin side (RLS: staff only)
export async function adminRequests(sb: SupabaseClient): Promise<InvitationRequest[]> {
  const { data, error } = await sb.from("partner_invitation_requests").select("*").order("created_at", { ascending: false }).limit(100); fail(error);
  return (data ?? []) as InvitationRequest[];
}
export async function adminSubmissions(sb: SupabaseClient): Promise<BusinessSubmission[]> {
  const { data, error } = await sb.from("partner_business_submissions").select("*").order("created_at", { ascending: false }).limit(100); fail(error);
  return (data ?? []) as BusinessSubmission[];
}
export async function setSubmissionChecks(sb: SupabaseClient, id: string, done: RequestCheck[]) {
  const { error } = await sb.rpc("set_partner_business_checks", { sub: id, done }); fail(error);
}
/** Links the submission to a listing (existing duplicate, or one just added in the admin hub) → the owner's one-time invite token. */
export async function linkSubmission(sb: SupabaseClient, id: string, establishmentId: string, note: string): Promise<string> {
  const { data, error } = await sb.rpc("link_partner_business", { sub: id, est: establishmentId, note }); fail(error);
  return data as string;
}
export async function declineSubmission(sb: SupabaseClient, id: string, reason: string) {
  const { error } = await sb.rpc("decline_partner_business", { sub: id, reason }); fail(error);
}
export async function setRequestChecks(sb: SupabaseClient, requestId: string, done: RequestCheck[]) {
  const { error } = await sb.rpc("set_partner_request_checks", { req: requestId, done }); fail(error);
}
export async function declineRequest(sb: SupabaseClient, requestId: string, reason: string) {
  const { error } = await sb.rpc("decline_partner_invitation_request", { req: requestId, reason }); fail(error);
}
export async function createInvitation(sb: SupabaseClient, a: { establishmentId: string; email: string; note: string; role?: "owner" | "manager"; requestId?: string }): Promise<string> {
  const { data, error } = await sb.rpc("create_partner_invitation", { est: a.establishmentId, invite_email: a.email, note: a.note, inv_role: a.role ?? "owner", from_request: a.requestId ?? null, from_transfer: null }); fail(error);
  return data as string;
}
export async function adminInvitations(sb: SupabaseClient): Promise<InvitationRow[]> {
  const { data, error } = await sb.from("partner_invitations").select("id,establishment_id,email,role,created_at,expires_at,accepted_at,revoked_at,request_id,transfer_id").order("created_at", { ascending: false }).limit(100); fail(error);
  return (data ?? []) as InvitationRow[];
}
export async function revokeInvitation(sb: SupabaseClient, id: string) {
  const { error } = await sb.rpc("revoke_partner_invitation", { inv: id }); fail(error);
}
export async function adminAccess(sb: SupabaseClient): Promise<{ id: string; establishment_id: string; user_id: string; role: string; source: string; created_at: string }[]> {
  const { data, error } = await sb.from("partner_access").select("id,establishment_id,user_id,role,source,created_at").is("revoked_at", null).order("created_at", { ascending: false }).limit(200); fail(error);
  return data ?? [];
}
export async function adminTransfers(sb: SupabaseClient): Promise<Transfer[]> {
  const { data, error } = await sb.from("partner_transfers").select("*").order("created_at", { ascending: false }).limit(100); fail(error);
  return (data ?? []) as Transfer[];
}
export async function decideTransfer(sb: SupabaseClient, id: string, approve: boolean, note: string): Promise<string | null> {
  const { data, error } = await sb.rpc("decide_partner_transfer", { tid: id, approve, note }); fail(error);
  return (data as string | null) ?? null;
}
export async function adminDisputes(sb: SupabaseClient): Promise<Dispute[]> {
  const { data, error } = await sb.from("partner_disputes").select("*").order("created_at", { ascending: false }).limit(100); fail(error);
  return (data ?? []) as Dispute[];
}
export async function decideDispute(sb: SupabaseClient, id: string, outcome: "claimant" | "more-evidence" | "current-owner", reason: string) {
  const { error } = await sb.rpc("decide_partner_dispute", { did: id, outcome, reason }); fail(error);
}
export async function adminPublications(sb: SupabaseClient): Promise<Publication[]> {
  const { data, error } = await sb.from("partner_publications").select("establishment_id,content,published_at,hidden").order("published_at", { ascending: false }).limit(100); fail(error);
  return (data ?? []) as Publication[];
}
export async function publicationHistory(sb: SupabaseClient, id: string): Promise<HistoryRow[]> {
  const { data, error } = await sb.from("partner_publication_history").select("*").eq("establishment_id", id).order("created_at", { ascending: false }).limit(20); fail(error);
  return (data ?? []) as HistoryRow[];
}
/**
 * D201 (PARTNER-15, migration 0041): staff take one photo off a published page (and its draft) with a reason the
 * partners are told; the file is then deleted from `partner-media` (staff may). Returns the page's remaining photos.
 */
export async function removePartnerPhoto(sb: SupabaseClient, id: string, photo: string, reason: string): Promise<string[]> {
  const { data, error } = await sb.rpc("staff_remove_partner_photo", { est: id, photo, reason }); fail(error);
  await sb.storage.from(PARTNER_MEDIA_BUCKET).remove([photo]).catch(() => undefined); // the page no longer uses it either way
  return (data ?? []) as string[];
}
export async function removeUpdate(sb: SupabaseClient, id: string, reason: string) {
  const { error } = await sb.rpc("remove_partner_update", { est: id, reason }); fail(error);
}
export async function setHidden(sb: SupabaseClient, id: string, hide: boolean, reason: string) {
  const { error } = await sb.rpc("set_partner_page_hidden", { est: id, hide, reason }); fail(error);
}
export async function staffEmails(sb: SupabaseClient, ids: string[]): Promise<Map<string, string>> {
  if (!ids.length) return new Map();
  const { data, error } = await sb.rpc("staff_user_emails", { ids: [...new Set(ids)] }); fail(error);
  return new Map(((data ?? []) as { id: string; email: string }[]).map((r) => [r.id, r.email]));
}
export async function listingNames(sb: SupabaseClient, ids: string[]): Promise<Map<string, string>> {
  if (!ids.length) return new Map();
  const { data, error } = await sb.from("restaurants").select("id,name").in("id", [...new Set(ids)]); fail(error);
  return new Map(((data ?? []) as { id: string; name: string }[]).map((r) => [r.id, r.name]));
}

/** Public page of a listing: Food venues live at /places/<id>/, other modules at /<module>/nearby/?id=<id>. */
/** D187: K's labelled test businesses ("sample-…") are hidden from customers; their page is a private preview. */
export const isTestBusiness = (id: string) => id.startsWith("sample-");
export const publicPageHref = (id: string, experiences: string[]) =>
  isTestBusiness(id) ? `/partner/sample/?id=${encodeURIComponent(id)}`
    : experiences.length === 0 || experiences.includes("food") ? `/places/${id}/` : `/${experiences[0]}/nearby/?id=${encodeURIComponent(id)}`;
/** D107: a listing only has a public page when one of its experiences is built (Nail & beauty is coming soon). */
export const hasPublicPage = (experiences: string[], id = "") =>
  isTestBusiness(id) || experiences.length === 0 || experiences.some((e) => EXPERIENCES.some((x) => x.id === e && x.implemented));
