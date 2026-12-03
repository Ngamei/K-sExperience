/**
 * D191 · "Hỏi đáp / Q&A" on a business page: the business's own answers, published through the Partner Portal.
 * Only answered questions are shown, in the owner's order; suggested questions read in the visitor's language, the
 * owner's own questions and every answer exactly as written (translation would need PO approval — see qa.ts).
 * Customers asking new questions / chat is a later phase.
 */
import { publicQa, type QaItem } from "@/lib/partner/qa";
import type { BusinessStrings } from "@/lib/i18n/business-dict";

export function BusinessQa({ items, s, locale }: { items: QaItem[] | undefined; s: BusinessStrings; locale: "vi" | "en" }) {
  const list = publicQa(items, locale);
  if (!list.length) return null;
  return (
    <section className="min-w-0 rounded-3xl border border-line/80 bg-paper p-4 md:p-5" data-testid="business-qa">
      <h2 className="font-display text-xl text-forest">{s.qa.title}</h2>
      <p className="mb-2 text-[11px] text-muted">{s.qa.note}</p>
      <div className="divide-y divide-line/70">
        {list.map((x) => (
          <details key={x.id} className="group py-1" data-testid="business-qa-item" data-own={x.own}>
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 text-sm font-medium [&::-webkit-details-marker]:hidden">
              <span>{x.q}</span>
              <span className="shrink-0 text-muted transition-transform group-open:rotate-180" aria-hidden>▾</span>
            </summary>
            <p className="whitespace-pre-line pb-2 text-sm text-[#3A5A52]" data-testid="business-qa-answer">{x.a}</p>
            {x.own && <p className="pb-2 text-[11px] text-muted">{s.qa.own}</p>}
          </details>
        ))}
      </div>
    </section>
  );
}
