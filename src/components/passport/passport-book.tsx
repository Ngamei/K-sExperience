"use client";
/**
 * D150 — the Food Passport as a booklet you flip through: cover → identity → one stamp page per region → restaurant
 * (visa) page → memories. Our own burgundy-and-gold cover and crest (no state name or national emblem). Arrows, dots,
 * swipe and the ←/→ keys turn the pages. Every page stays in the page (hidden when not open) so its numbers are
 * always there for screen readers' "find" and for tests.
 */
import Link from "next/link";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { useUser } from "@/lib/store/user";
import { useT } from "@/lib/i18n/use-t";
import { useAuth } from "@/components/shell/auth-provider";
import { useFoodData } from "@/components/food/food-data";
import { useDestination } from "@/lib/places/use-destination";
import { passportProgress } from "@/lib/food/passport";
import { inkFor, stampDate } from "@/lib/food/stamp";
import { DishArt } from "@/components/food/dish-art";
import { sized } from "@/components/food/dish-image";
import { cn } from "@/lib/utils";
import { DishStamp, EmptyStamp, PlaceStamp, RegionSeal } from "./stamps";

const C = {
  note: { en: "Food Passport · your own record, not an official document", vi: "Hộ chiếu ẩm thực · ghi chép cá nhân, không phải giấy tờ" },
  open: { en: "TAP TO OPEN", vi: "CHẠM ĐỂ MỞ" },
  openAria: { en: "Open your Food Passport", vi: "Mở hộ chiếu ẩm thực" },
  prev: { en: "Previous page", vi: "Trang trước" },
  next: { en: "Next page", vi: "Trang sau" },
  cover: { en: "Cover", vi: "Bìa" },
  identity: { en: "Identity", vi: "Nhận dạng" },
  stamps: { en: "Stamps", vi: "Dấu" },
  visa: { en: "Visa", vi: "Visa" },
  memories: { en: "Memories", vi: "Khoảnh khắc" },
  guest: { en: "Guest", vi: "Khách" },
  photo: { en: "Your photo", vi: "Ảnh của bạn" },
  regionHelp: { en: "Each stamp is a dish you tried. Faint circles are still to collect — tap one to open the dish.", vi: "Mỗi con dấu là một món bạn đã thử. Vòng mờ là món chưa thử — chạm để mở món." },
  visaHelp: { en: "A restaurant is stamped when you tell us which dish you had there. Tap a stamp to open the place.", vi: "Quán được đóng dấu khi bạn chọn món đã ăn ở đó. Chạm con dấu để mở quán." },
  noVisa: { en: "No restaurant stamps yet. On a restaurant page, tap “I tried here”.", vi: "Chưa có quán nào. Ở trang quán, chạm “Đã ăn ở đây”." },
  noMemories: { en: "Ratings and notes you add on a dish page appear here.", vi: "Đánh giá và ghi chú bạn thêm ở trang món sẽ hiện ở đây." },
  places: { en: "restaurants", vi: "quán" },
  own: { en: "Stamps are what you say you tried — your own record, not checked by us.", vi: "Con dấu là những gì bạn tự ghi là đã thử — không phải do chúng tôi xác minh." },
} as const;

const Label = ({ vi, en }: { vi: string; en: string }) => <p className="text-[9.5px] uppercase tracking-[0.08em] text-[#6E5A45]">{vi} / {en}</p>;

function Paper({ children, testid }: { children: React.ReactNode; testid?: string }) {
  return <div className="passport-paper flex min-h-full flex-col gap-3 rounded-[4px_12px_12px_4px] py-5 pl-7 pr-5 font-display text-[#2B2320]" data-testid={testid}>{children}</div>;
}

export function PassportBook() {
  const { t, locale } = useT();
  const L = (k: keyof typeof C) => C[k][locale];
  const { dishes, regions, regionById, dishById, restaurants, provinces } = useFoodData();
  // D183 — the Passport shows the chosen country's dishes, regions and city.
  const dest = useDestination();
  const { status, user, profile } = useAuth();
  const triedObj = useUser((s) => s.tried);
  const visited = useUser((s) => s.visited);
  const notes = useUser((s) => s.notes);
  const savedCount = useUser((s) => s.saved.length + s.savedVenues.length);
  const tried = useMemo(() => new Set(Object.keys(triedObj)), [triedObj]);
  const p = passportProgress(dishes, regions, tried);
  const [page, setPage] = useState(0);
  const touch = useRef<number | null>(null);

  const name = status === "signed-in" ? profile?.display_name || L("guest") : L("guest");
  const number = user ? `KSX-${(parseInt(user.id.replace(/[^0-9a-f]/gi, "").slice(0, 6) || "0", 16) % 10000).toString().padStart(4, "0")}` : "KSX-0000";
  const since = [...Object.values(triedObj), ...Object.values(visited)].sort()[0];
  const favourite = Object.entries(notes).filter(([, n]) => n.rating).sort((a, b) => (b[1].rating ?? 0) - (a[1].rating ?? 0) || b[1].updatedAt.localeCompare(a[1].updatedAt))[0];
  const visits = Object.entries(visited).sort((a, b) => b[1].localeCompare(a[1]));
  const memories = Object.entries(notes).sort((a, b) => b[1].updatedAt.localeCompare(a[1].updatedAt));
  const mrz = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/gi, "D").toUpperCase().replace(/[^A-Z0-9]+/g, "<");
  const fav = favourite ? dishById.get(favourite[0]) : undefined;

  const pages: { key: string; label: string; body: React.ReactNode }[] = [
    {
      key: "cover", label: L("cover"),
      body: (
        <button type="button" onClick={() => setPage(1)} aria-label={L("openAria")} className="passport-cover flex h-full w-full rounded-[6px_14px_14px_6px] p-3.5 text-[#E0C48A]" data-testid="passport-cover">
          <span className="flex flex-1 flex-col items-center justify-between rounded border border-[#E0C48A]/55 px-4 pb-5 pt-9 text-center font-display">
            <span className="text-[11.5px] tracking-[0.2em]">K’S EXPERIENCE · {dest.cuisine.vi.toUpperCase()}</span>
            <span className="flex flex-col items-center gap-4">
              <span className="text-[26px] font-bold leading-tight tracking-[0.04em]">HỘ CHIẾU<br />ẨM THỰC</span>
              <span className="grid size-20 place-items-center rounded-full border-[1.5px] border-[#E0C48A] shadow-[inset_0_0_0_5px_#5E1626,inset_0_0_0_6px_#E0C48A]">
                <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden><path d="M3 12h18a9 9 0 0 1-18 0z" /><path d="M8 8c0-1.5 1-1.5 1-3M12 8c0-1.5 1-1.5 1-3M16 8c0-1.5 1-1.5 1-3" /><path d="M14 2.5l6 7M16.5 2l5.5 6.5" /></svg>
              </span>
              <span className="text-xl font-semibold tracking-[0.3em]">FOOD PASSPORT</span>
              <span className="text-[13px] italic">{dest.cc === "vn" ? "Thành phố Hồ Chí Minh" : dest.city.en}</span>
            </span>
            <span className="text-[11px] tracking-[0.24em]">{L("open")}</span>
          </span>
        </button>
      ),
    },
    {
      key: "identity", label: L("identity"),
      body: (
        <Paper testid="passport-identity">
          <div className="grid grid-cols-3 gap-2 border-b border-[#8C7346]/35 pb-2.5">
            <div><Label vi="Loại" en="Type" /><p className="text-[17px] font-bold">FP</p></div>
            <div><Label vi="Mã" en="Code" /><p className="text-[17px] font-bold">KSX</p></div>
            <div><Label vi="Số" en="No." /><p className="text-[17px] font-bold">{number}</p></div>
          </div>
          <div className="flex gap-3.5">
            <div className="space-y-1">
              <div className="grid h-32 w-[104px] place-items-center border-4 border-paper bg-[#E3D8C0] text-center font-sans text-[11px] text-[#6E5A45] shadow-[0_1px_4px_rgba(60,40,20,.3)]">
                <span className="font-display text-4xl text-[#7A2333]">{name.slice(0, 1).toUpperCase()}</span>
              </div>
              <Label vi="Ảnh" en="Photo" />
            </div>
            <dl className="grid min-w-0 flex-1 grid-cols-2 content-start gap-2.5" data-testid="passport-stats">
              <div className="col-span-2"><dt><Label vi="Tên" en="Name" /></dt><dd className="truncate text-[17px]">{name}</dd></div>
              <div><dt><Label vi="Từ" en="Since" /></dt><dd className="text-[15px]">{since ? stampDate(since) : "—"}</dd></div>
              <div><dt><Label vi="Nơi ăn" en="City" /></dt><dd className="text-[15px]">{dest.cc === "vn" ? "TP.HCM" : dest.city.en}</dd></div>
              <div><dt><Label vi="Đã thử" en="Tried" /><span className="sr-only">{t("passport.tried")}</span></dt><dd className="text-[15px]" data-testid="passport-tried">{p.triedCount}/{p.total}</dd></div>
              <div><dt><Label vi="Vùng" en="Regions" /></dt><dd className="text-[15px]" data-testid="passport-regions-explored">{p.regionsExplored}/{regions.length}</dd></div>
            </dl>
          </div>
          <dl className="grid grid-cols-2 gap-2.5 sm:grid-cols-4" data-testid="passport-more-stats">
            <div><dt><Label vi="Tỉnh" en="Provinces" /><span className="sr-only">{t("passport.provinces")}</span></dt><dd className="text-[15px]">{p.provincesTried}/{provinces.length}</dd></div>
            <div><dt><Label vi="Quán" en="Restaurants" /><span className="sr-only">{t("passport.venuesVisited")}</span></dt><dd className="text-[15px]" data-testid="passport-visited">{visits.length}</dd></div>
            <div><dt><Label vi="Đã lưu" en="Saved" /><span className="sr-only">{t("passport.saved")}</span></dt><dd className="text-[15px]">{savedCount}</dd></div>
            <div><dt><Label vi="Ghi chú" en="Notes" /><span className="sr-only">{t("passport.notes")}</span></dt><dd className="text-[15px]" data-testid="passport-notes">{memories.length}</dd></div>
            <div className="col-span-2"><dt><Label vi="Món yêu thích" en="Favourite" /></dt><dd className="text-[15px]">{fav ? `${fav.nameVi} ${"★".repeat(favourite![1].rating ?? 0)}` : "—"}</dd></div>
            <div className="col-span-2"><dt><Label vi="Vùng hoàn thành" en="Regions done" /><span className="sr-only">{t("passport.regionsDone")}</span></dt><dd className="text-[15px]">{p.regionsCompleted}/{regions.length}</dd></div>
          </dl>
          <p className="text-[13.5px] leading-snug text-[#4B3E33]">{L("own")}</p>
          <p className="mt-auto overflow-hidden whitespace-nowrap border-t border-[#8C7346]/35 pt-2.5 font-stamp text-[12.5px] leading-relaxed tracking-[0.06em] text-[#3B302A]" aria-hidden>
            {`FP<KSX<${mrz(name)}`.padEnd(44, "<")}<br />{`${number.replace("-", "")}<${p.triedCount}<${visits.length}<${fav ? mrz(fav.nameVi) : ""}`.padEnd(44, "<")}
          </p>
        </Paper>
      ),
    },
    ...p.perRegion.map((r, i) => {
      const reg = regionById.get(r.regionId as never)!;
      const inRegion = dishes.filter((d) => d.regionIds.includes(r.regionId as never)).sort((a, b) => Number(!triedObj[a.id]) - Number(!triedObj[b.id]) || (triedObj[a.id] ?? "").localeCompare(triedObj[b.id] ?? "") || a.nameVi.localeCompare(b.nameVi, "vi"));
      return {
        key: r.regionId, label: `${L("stamps")} · ${reg.nameVi}`,
        body: (
          <Paper testid={`passport-region-${r.regionId}`}>
            <p className="text-[9.5px] tracking-[0.1em] text-[#6E5A45]">{String(i + 3).padStart(2, "0")} · DẤU / STAMPS · VÙNG / REGION</p>
            <div className="flex items-baseline justify-between border-b border-[#8C7346]/35 pb-2">
              <h2 className="text-2xl font-bold" style={{ color: inkFor(r.regionId) }}>{reg.nameVi}</h2>
              <span className="text-[15px] font-semibold">{r.tried}/{r.total}</span>
            </div>
            {r.total > 0 && r.tried === r.total && <div className="flex justify-center"><RegionSeal name={reg.nameVi} count={r.total} /></div>}
            <p className="text-[13.5px] leading-snug text-[#4B3E33]">{L("regionHelp")}</p>
            <div className="grid grid-cols-3 justify-items-center gap-x-1.5 gap-y-2.5 pt-1 sm:grid-cols-4">
              {inRegion.map((d) => (
                <Link key={d.id} href={`/dishes/${d.id}/`} aria-label={d.nameVi} className="rounded-full focus-visible:outline-2">
                  {triedObj[d.id] ? <DishStamp dish={d} date={triedObj[d.id]} size={88} /> : <EmptyStamp dish={d} />}
                </Link>
              ))}
            </div>
          </Paper>
        ),
      };
    }),
    {
      key: "visa", label: L("visa"),
      body: (
        <Paper testid="passport-visa">
          <p className="text-[9.5px] tracking-[0.1em] text-[#6E5A45]">09 · VISA / QUÁN ĐÃ ĐẾN</p>
          <div className="flex items-baseline justify-between border-b border-[#8C7346]/35 pb-2">
            <h2 className="text-2xl font-bold">{locale === "vi" ? "Quán đã ăn" : "Restaurants"}</h2>
            <span className="text-[15px] font-semibold">{visits.length} {L("places")}</span>
          </div>
          <p className="text-[13.5px] leading-snug text-[#4B3E33]">{visits.length ? L("visaHelp") : L("noVisa")}</p>
          <div className="flex flex-wrap items-start justify-around gap-4 pt-2">
            {visits.map(([id, date]) => {
              const r = restaurants.find((x) => x.id === id);
              return r ? <Link key={id} href={`/places/${id}/`}><PlaceStamp id={id} name={r.name} area={r.neighbourhood} date={date} /></Link> : null;
            })}
          </div>
        </Paper>
      ),
    },
    {
      key: "memories", label: L("memories"),
      body: (
        <Paper testid="passport-memories">
          <p className="text-[9.5px] tracking-[0.1em] text-[#6E5A45]">10 · KHOẢNH KHẮC / MEMORIES</p>
          <h2 className="border-b border-[#8C7346]/35 pb-2 text-2xl font-bold">{name}</h2>
          {memories.length === 0 && <p className="text-[13.5px] text-[#4B3E33]">{L("noMemories")}</p>}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {memories.map(([id, n], k) => {
              const d = dishById.get(id);
              if (!d) return null;
              const photo = d.photos[0];
              return (
                <Link key={id} href={`/dishes/${id}/`} className="rounded bg-paper p-1.5 pb-2 shadow-[0_2px_6px_rgba(60,40,20,.18)]" style={{ transform: `rotate(${k % 2 ? 1.2 : -1.2}deg)` }} data-testid="passport-memory">
                  {/* eslint-disable-next-line @next/next/no-img-element -- licensed Commons photo; static export */}
                  {photo ? <img src={sized(photo.url, 360)} alt="" className="h-24 w-full object-cover" loading="lazy" /> : <span className="grid h-24 place-items-center bg-[#EDE3CC]"><DishArt type={d.dishType} category={d.category} size={56} ring={false} className="bg-transparent" /></span>}
                  <p className="mt-1.5 flex items-center gap-1 text-[14px] font-bold leading-tight">{d.nameVi}</p>
                  {n.rating ? <p className="flex text-ochre" aria-label={`${n.rating}/5`}>{Array.from({ length: n.rating }, (_, j) => <Star key={j} className="size-3.5 fill-current" aria-hidden />)}</p> : null}
                  {n.note && <p className="line-clamp-3 text-[12.5px] leading-snug text-[#4B3E33]">{n.note}</p>}
                </Link>
              );
            })}
          </div>
        </Paper>
      ),
    },
  ];
  const last = pages.length - 1;
  const go = (n: number) => setPage(Math.max(0, Math.min(last, n)));

  return (
    <section className="flex flex-col items-center gap-4" aria-roledescription="booklet" aria-label={t("passport.title")} data-testid="passport-book" data-page={pages[page].key}>
      <p className="text-center text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#7A2E2E]">{L("note")}</p>
      <div
        className="w-full max-w-[480px]"
        onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => { const s = touch.current; touch.current = null; if (s === null) return; const dx = e.changedTouches[0].clientX - s; if (Math.abs(dx) > 60) go(page + (dx < 0 ? 1 : -1)); }}
        onKeyDown={(e) => { if (e.key === "ArrowRight") go(page + 1); if (e.key === "ArrowLeft") go(page - 1); }}
      >
        {pages.map((pg, i) => (
          <div key={pg.key} hidden={i !== page} className={i === 0 ? "h-[560px]" : "min-h-[560px] [&>div]:min-h-[560px]"} aria-label={pg.label} data-testid={`passport-page-${pg.key}`}>
            {pg.body}
          </div>
        ))}
      </div>
      <div className="flex flex-col items-center gap-1.5">
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => go(page - 1)} disabled={page === 0} aria-label={L("prev")} className="grid size-11 place-items-center rounded-full border border-line bg-paper text-[#7A2333] disabled:text-[#B5AE9E]" data-testid="passport-prev"><ChevronLeft className="size-5" /></button>
          <span className="flex">
            {pages.map((pg, i) => (
              <button key={pg.key} type="button" onClick={() => go(i)} aria-label={pg.label} aria-current={i === page ? "page" : undefined} className="grid h-11 w-[18px] place-items-center">
                <span className={cn("size-[7px] rounded-full", i === page ? "bg-[#7A2333]" : "bg-[#D5CDBF]")} />
              </button>
            ))}
          </span>
          <button type="button" onClick={() => go(page + 1)} disabled={page === last} aria-label={L("next")} className="grid size-11 place-items-center rounded-full border border-line bg-paper text-[#7A2333] disabled:text-[#B5AE9E]" data-testid="passport-next"><ChevronRight className="size-5" /></button>
        </div>
        <span className="text-center text-[12.5px] text-muted" aria-live="polite" data-testid="passport-page-label">{pages[page].label} · {page + 1}/{pages.length}</span>
      </div>
    </section>
  );
}
