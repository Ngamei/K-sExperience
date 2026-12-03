/**
 * D191 · Partner Q&A ("Hỏi đáp") — PO 03/12/2026: "Q&A with pre-answered questions first, chat later".
 *
 * Owners answer common questions picked from a list that depends on the business type, plus up to QA_MAX_CUSTOM
 * questions of their own. Stored in the partner content (`qa`, migration 0034) so it goes through the same
 * draft → preview → publish flow as everything else. Rules (same in partner_content_valid, 0034):
 *   • up to QA_MAX items; each is EITHER a suggested question (`key`) OR the owner's own question (`q`), never both;
 *   • a suggested key appears at most once; at most QA_MAX_CUSTOM own questions;
 *   • the answer (`a`) is optional in a draft (the owner picked the question but has not answered yet). An unanswered
 *     question is never shown to customers (rule 1: K's never invents an answer).
 * Suggested questions are shown in the reader's language; the owner's own questions and every answer are shown as the
 * owner wrote them. Machine translation would be an external service → "needs PO" (seam: `qaAnswerText`).
 *
 * Seam for later (not built): customers asking new questions / chat. A future `partner_questions` table (customer →
 * branch, moderated) would feed new `q` items here once the owner answers; nothing in this module needs to change.
 */
import type { BusinessType } from "@/lib/business/profile";

export const QA_MAX = 20;
export const QA_MAX_CUSTOM = 8;
export const QA_Q_MIN = 5;
export const QA_Q_MAX = 200;
export const QA_A_MAX = 1000;
export const QA_KEY_RE = /^[a-z][a-z0-9_]{1,39}$/;

export interface QaItem { key?: string; q?: string; a?: string }

/** Suggested questions (wording only — K's never supplies the answer). */
export const QA_QUESTIONS: Record<string, { vi: string; en: string }> = {
  beginners: { vi: "Người mới có tập được không?", en: "Can complete beginners join?" },
  bring: { vi: "Có cần mang gì không?", en: "Do I need to bring anything?" },
  parking: { vi: "Có chỗ gửi xe không?", en: "Is there parking?" },
  english_staff: { vi: "Có nhân viên nói tiếng Anh không?", en: "Do any staff speak English?" },
  cancellation: { vi: "Hủy lịch thế nào?", en: "How do I cancel a booking?" },
  trial_class: { vi: "Có buổi tập thử không?", en: "Is there a trial class?" },
  pregnancy: { vi: "Bà bầu có tập được không?", en: "Can I join while pregnant?" },
  booking_ahead: { vi: "Có cần đặt trước không?", en: "Do I need to book ahead?" },
  payment: { vi: "Thanh toán bằng cách nào?", en: "How can I pay?" },
  vegetarian: { vi: "Có món chay không?", en: "Are there vegetarian dishes?" },
  english_menu: { vi: "Có thực đơn tiếng Anh không?", en: "Is there an English menu?" },
  kids: { vi: "Có phù hợp với trẻ em không?", en: "Is it suitable for children?" },
  duration: { vi: "Một lần làm mất bao lâu?", en: "How long does a visit take?" },
  equipment_rental: { vi: "Có cho thuê vợt / dụng cụ không?", en: "Can I rent a paddle / equipment?" },
};

const COMMON = ["parking", "english_staff", "booking_ahead", "payment"];
/** The suggested list per business type, in the order the editor offers them (Pilates first, PO). */
export const QA_SETS: Record<BusinessType, string[]> = {
  pilates: ["beginners", "bring", "parking", "english_staff", "cancellation", "trial_class", "pregnancy", "payment"],
  restaurant: ["vegetarian", "english_menu", "parking", "booking_ahead", "kids", "payment"],
  cafe: ["parking", "english_menu", "payment", "kids"],
  bar: ["booking_ahead", "english_menu", "parking", "payment"],
  "nail-salon": ["booking_ahead", "duration", "english_staff", "parking", "cancellation", "payment"],
  spa: ["booking_ahead", "duration", "english_staff", "parking", "cancellation", "payment"],
  "head-spa": ["booking_ahead", "duration", "english_staff", "parking", "cancellation", "payment"],
  pickleball: ["beginners", "equipment_rental", "booking_ahead", "parking", "cancellation", "payment"],
  boutique: [...COMMON],
};

/** The question as customers read it: a suggested question in their language, or the owner's own words. */
export function qaQuestionText(item: QaItem, locale: "vi" | "en"): string | null {
  if (item.key) return QA_QUESTIONS[item.key]?.[locale] ?? null;
  return item.q?.trim() || null;
}
/** The answer as written by the owner. Seam: machine translation would go here (needs PO approval). */
export const qaAnswerText = (item: QaItem): string | null => item.a?.trim() || null;

/** What a customer sees: answered items only, in the owner's order; unknown suggested keys are skipped. */
export function publicQa(items: QaItem[] | undefined, locale: "vi" | "en"): { id: string; q: string; a: string; own: boolean }[] {
  return (items ?? []).flatMap((it, i) => {
    const q = qaQuestionText(it, locale);
    const a = qaAnswerText(it);
    return q && a ? [{ id: it.key ?? `own-${i}`, q, a, own: !it.key }] : [];
  });
}

/** Problems with the Q&A list (the editor shows these; the database refuses the same things). */
export function qaProblems(items: QaItem[] | undefined): ("too_many" | "too_many_custom" | "duplicate" | "both_or_neither")[] {
  const out = new Set<"too_many" | "too_many_custom" | "duplicate" | "both_or_neither">();
  const list = items ?? [];
  if (list.length > QA_MAX) out.add("too_many");
  if (list.filter((x) => !x.key).length > QA_MAX_CUSTOM) out.add("too_many_custom");
  const keys = list.flatMap((x) => (x.key ? [x.key] : []));
  if (new Set(keys).size !== keys.length) out.add("duplicate");
  if (list.some((x) => Boolean(x.key) === (x.q !== undefined))) out.add("both_or_neither");
  return [...out];
}
