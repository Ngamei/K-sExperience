"use client";
/**
 * D191 · "Hỏi đáp / Q&A" in the Partner Portal editor: pick from the suggested questions for this business type,
 * answer, reorder, remove, and add up to QA_MAX_CUSTOM questions of your own. Saved in the draft with everything else
 * and published with the page (partner_content_valid → partner_qa_ok, migration 0034). Unanswered questions stay in
 * the draft and are never shown to customers.
 */
import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { BusinessType } from "@/lib/business/profile";
import type { PartnerContent } from "@/lib/partner/content";
import { QA_A_MAX, QA_MAX, QA_MAX_CUSTOM, QA_Q_MAX, QA_Q_MIN, QA_QUESTIONS, QA_SETS, qaProblems, type QaItem } from "@/lib/partner/qa";
import { fill } from "@/lib/i18n/partner-dict";
import { useT } from "@/lib/i18n/use-t";
import { field, usePartnerStrings } from "./partner-common";

const small = "text-[11px] uppercase tracking-[0.08em] text-muted";

export function QaSection({ btype, c, set }: { btype: BusinessType; c: PartnerContent; set: (k: "qa", v: PartnerContent["qa"]) => void }) {
  const s = usePartnerStrings().qaEditor;
  const { locale } = useT();
  const items: QaItem[] = c.qa ?? [];
  const [own, setOwn] = useState("");
  const update = (next: QaItem[]) => set("qa", next.length ? next : undefined);
  const patch = (i: number, p: Partial<QaItem>) => update(items.map((x, j) => (j === i ? { ...x, ...p } : x)));
  const move = (i: number, d: -1 | 1) => { const n = [...items]; [n[i], n[i + d]] = [n[i + d], n[i]]; update(n); };
  const picked = new Set(items.flatMap((x) => (x.key ? [x.key] : [])));
  const suggestions = (QA_SETS[btype] ?? []).filter((k) => !picked.has(k) && QA_QUESTIONS[k]);
  const ownCount = items.filter((x) => !x.key).length;
  const full = items.length >= QA_MAX;
  const canAddOwn = !full && ownCount < QA_MAX_CUSTOM && own.trim().length >= QA_Q_MIN;
  const addOwn = () => { if (!canAddOwn) return; update([...items, { q: own.trim().slice(0, QA_Q_MAX) }]); setOwn(""); };
  const problems = qaProblems(items.map((x) => (x.key ? x : { ...x, q: (x.q?.trim().length ?? 0) >= QA_Q_MIN ? x.q : undefined })));

  return (
    <section className="space-y-4 rounded-3xl border border-line/80 bg-paper p-4 md:p-5" data-testid="partner-qa">
      <div>
        <h2 className="font-display text-xl text-forest">{s.title}</h2>
        <p className="mt-0.5 text-xs text-muted">{s.hint}</p>
        <p className="mt-1 text-xs text-muted" data-testid="partner-qa-count">{fill(s.count, { n: String(items.length), max: String(QA_MAX) })}</p>
      </div>

      {items.length > 0 && (
        <ol className="space-y-3">
          {items.map((it, i) => {
            const answered = Boolean(it.a?.trim());
            const qid = `pe-qa-${i}`;
            return (
              <li key={it.key ?? `own-${i}`} className="rounded-2xl border border-line/80 bg-ivory/60 p-3" data-testid="partner-qa-item" data-key={it.key ?? ""} data-own={!it.key}>
                <div className="flex items-start gap-2">
                  <div className="min-w-0 flex-1">
                    {it.key ? (
                      <p className="font-medium" id={qid} data-testid="partner-qa-question">{QA_QUESTIONS[it.key]?.[locale] ?? it.key}</p>
                    ) : (<>
                      <span className="text-[11px] text-muted">{s.ownTag}</span>
                      <input id={qid} className={field + " mt-0.5 font-medium"} value={it.q ?? ""} maxLength={QA_Q_MAX} aria-label={s.own} onChange={(e) => patch(i, { q: e.target.value })} data-testid="partner-qa-own-q" />
                    </>)}
                  </div>
                  <span className="flex shrink-0 gap-0.5">
                    <Button type="button" size="sm" variant="ghost" aria-label={`${s.up} ${i + 1}`} disabled={i === 0} onClick={() => move(i, -1)} data-testid="partner-qa-up"><ArrowUp /></Button>
                    <Button type="button" size="sm" variant="ghost" aria-label={`${s.down} ${i + 1}`} disabled={i === items.length - 1} onClick={() => move(i, 1)} data-testid="partner-qa-down"><ArrowDown /></Button>
                    <Button type="button" size="sm" variant="ghost" aria-label={`${s.remove} ${i + 1}`} onClick={() => update(items.filter((_, j) => j !== i))} data-testid="partner-qa-remove"><Trash2 /></Button>
                  </span>
                </div>
                <label className="sr-only" htmlFor={`${qid}-a`}>{s.answer}</label>
                <textarea id={`${qid}-a`} className={field + " mt-2 h-20 py-2"} value={it.a ?? ""} maxLength={QA_A_MAX} placeholder={s.answerPlaceholder} aria-describedby={qid}
                  onChange={(e) => patch(i, { a: e.target.value || undefined })} data-testid="partner-qa-answer" />
                <p className="mt-1 flex justify-between text-[11px] text-muted">
                  {answered ? <span /> : <span className="text-[#8a6420]" data-testid="partner-qa-unanswered">{s.unanswered}</span>}
                  <span>{(it.a ?? "").length} / {QA_A_MAX}</span>
                </p>
              </li>
            );
          })}
        </ol>
      )}

      <div>
        <p className={small}>{s.suggested}</p>
        {suggestions.length ? (<>
          <p className="mt-0.5 text-xs text-muted">{s.suggestedHint}</p>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {suggestions.map((k) => (
              <li key={k}><button type="button" disabled={full} onClick={() => update([...items, { key: k }])} className="inline-flex min-h-9 items-center gap-1 rounded-full border border-forest/30 bg-paper px-3 text-sm text-forest hover:bg-sage-soft disabled:opacity-50" data-testid="partner-qa-suggest" data-key={k}>
                <Plus className="size-3.5" aria-hidden />{QA_QUESTIONS[k][locale]}</button></li>
            ))}
          </ul>
        </>) : <p className="mt-0.5 text-xs text-muted">{s.allPicked}</p>}
      </div>

      <div>
        <label className={small} htmlFor="pe-qa-own">{s.own}</label>
        <div className="mt-1 flex gap-1.5">
          <input id="pe-qa-own" className={field} value={own} maxLength={QA_Q_MAX} placeholder={s.ownPlaceholder} onChange={(e) => setOwn(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addOwn(); } }} data-testid="partner-qa-own-input" />
          <Button type="button" variant="outline" size="sm" className="h-11 shrink-0" onClick={addOwn} disabled={!canAddOwn} data-testid="partner-qa-own-add"><Plus /> {s.addOwn}</Button>
        </div>
        <p className="mt-1 text-xs text-muted">{fill(s.ownCount, { n: String(ownCount), max: String(QA_MAX_CUSTOM) })}</p>
      </div>

      {problems.length > 0 && <ul className="text-xs text-[#8a3f26]" role="alert" data-testid="partner-qa-problems">{problems.map((p) => <li key={p}>{s.problems[p]}</li>)}</ul>}
    </section>
  );
}
