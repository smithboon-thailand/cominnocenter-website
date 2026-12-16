"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import SdgWheel from "@/components/sdg/SdgWheel";
import { SDG, SDG_IDS, sdgAria, type SdgId } from "@/data/sdg";
import { projects } from "@/data/projects";
import { localePath, type Locale } from "@/lib/locale";
import { projectOutcome, projectTitle } from "@/lib/projectCopy";

const COPY = {
  th: {
    kicker: "สำรวจตามเป้าหมาย",
    title: "แตะซี่ของวงล้อ ดูว่าเราทำอะไรกับเป้าหมายนั้น",
    lede: "ความยาวของแต่ละซี่คือจำนวนโครงการจริงของศูนย์ฯ ในเป้าหมายนั้น",
    count: (n: number) => `${n} โครงการ`,
    all: (n: number) => `ดูทั้ง ${n} โครงการของเป้าหมายนี้`,
    open: "ยังไม่มีโครงการในเป้าหมายนี้ เราเปิดรับความร่วมมือ",
    openCta: "คุยกับเราเรื่องเป้าหมายนี้",
    every: "ดูทั้ง 17 เป้าหมาย",
  },
  en: {
    kicker: "Explore by goal",
    title: "Tap a segment of the wheel to see our work on that goal",
    lede: "The length of each segment is the centre's actual number of projects on that goal",
    count: (n: number) => `${n} ${n === 1 ? "project" : "projects"}`,
    all: (n: number) => (n === 1 ? "See the project on this goal" : `See all ${n} projects on this goal`),
    open: "No projects on this goal yet. We are open to collaboration",
    openCta: "Talk to us about this goal",
    every: "See all 17 goals",
  },
  zh: {
    kicker: "按目标探索",
    title: "点击轮盘上的一段，看看我们在该目标上做了什么",
    lede: "每一段的长度代表本中心在该目标上的实际项目数量",
    count: (n: number) => `${n} 个项目`,
    all: (n: number) => `查看该目标的全部 ${n} 个项目`,
    open: "该目标暂无项目，欢迎与我们合作",
    openCta: "就这一目标与我们洽谈",
    every: "查看全部 17 项目标",
  },
} as const;

/**
 * วงล้อ SDG แบบสำรวจบนหน้าแรก (ช่วงที่ 4 · ธ.ค. 2569)
 *
 * กดซี่ → แผงข้างๆ แสดงโครงการจริงของเป้าหมายนั้น (สูงสุด 3) + ลิงก์ไปรายการเต็มที่ /impact?sdg=N
 * ข้อมูลทั้งหมดอ่านจาก `projects.ts` (เกณฑ์นับเดียวกับวงล้อบน /sdg: เป้าหมายหลักและรอง)
 * ค่าเริ่มต้น = เป้าหมายที่มีโครงการมากที่สุด เพื่อให้ HTML ที่ build ออกมามีแผงที่เต็มตั้งแต่แรก
 *
 * **เรื่องสี (BRAND.md PART H): หน้าแรกมีเพดาน 6 สี SDG ต่อ viewport** และ /sdg เป็นหน้าเดียวที่ใช้ 17 สีเต็ม
 * ค่าเริ่มต้นจึงเป็น `tone="mono"` — ซี่เป็นสีเทากระดาษ มีสีเฉพาะซี่ที่เลือก/ชี้ กับแผงของเป้าหมายนั้น
 * ฉบับ 17 สีเต็ม (`tone="full"`) ดูเทียบได้บน Preview ด้วย `?wheel=full` เท่านั้น
 * จะใช้จริงได้ต่อเมื่อผู้ใช้อนุมัติแก้ PART H
 */
const PREVIEW = process.env.NEXT_PUBLIC_VERCEL_ENV === "preview" || process.env.NODE_ENV !== "production";

export default function HomeSdgExplorer({ locale = "th" }: { locale?: Locale }) {
  const t = COPY[locale];

  const byGoal = useMemo(() => {
    const map = new Map<SdgId, typeof projects>();
    for (const id of SDG_IDS) map.set(id, projects.filter((p) => p.sdg.includes(id)));
    return map;
  }, []);

  const initial = useMemo(
    () => [...SDG_IDS].sort((a, b) => (byGoal.get(b)?.length ?? 0) - (byGoal.get(a)?.length ?? 0) || a - b)[0],
    [byGoal]
  );
  const [selected, setSelected] = useState<SdgId>(initial);
  const [tone, setTone] = useState<"mono" | "full">("mono");
  useEffect(() => {
    if (PREVIEW && new URLSearchParams(window.location.search).get("wheel") === "full") setTone("full");
  }, []);

  const goal = SDG[selected];
  const list = byGoal.get(selected) ?? [];
  const impactHref = (id: SdgId) => `${localePath(locale, "/impact")}?sdg=${id}`;

  return (
    <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
      <div>
        <p className="text-[13px] font-medium leading-[1.4] tracking-[0.12em] text-pink-500">{t.kicker}</p>
        <h2 className="mt-2 text-h2-m text-ink-900 md:text-h2">{t.title}</h2>
        <p className="mt-3 max-w-prose text-[17px] leading-[1.7] text-ink-700">{t.lede}</p>
        <div className="mt-8">
          <SdgWheel
            locale={locale}
            tone={tone}
            selected={selected}
            onSelect={setSelected}
            selectHref={impactHref}
          />
        </div>
      </div>

      {/* แผงของเป้าหมายที่เลือก — พื้น tint + แถบ pure ด้านบน ตัวอักษร deep (BRAND.md B3) */}
      <div
        aria-live="polite"
        className="overflow-hidden rounded-lg border border-ink-300 bg-white"
      >
        <span aria-hidden className="block h-1.5 transition-colors duration-200 ease-brand motion-reduce:transition-none" style={{ backgroundColor: goal.pure }} />
        <div className="p-6 md:p-8">
          <p
            className="inline-flex items-center gap-2 rounded px-2.5 py-1 text-[14px] font-medium leading-[1.4] transition-colors duration-200 ease-brand motion-reduce:transition-none"
            style={{ backgroundColor: goal.tint, color: goal.deep }}
            aria-label={sdgAria(selected, locale)}
          >
            <span aria-hidden className="h-2 w-2 rounded-full" style={{ backgroundColor: goal.pure }} />
            SDG {selected} {goal[locale]}
          </p>

          {list.length > 0 ? (
            <>
              <p className="mt-3 text-[15px] leading-[1.6] text-ink-500">{t.count(list.length)}</p>
              <ul className="mt-4 divide-y divide-ink-100 border-t border-ink-100">
                {list.slice(0, 3).map((p) => (
                  <li key={p.slug}>
                    <Link
                      href={localePath(locale, `/impact/${p.slug}`)}
                      className="group block py-4 focus-visible:outline-none focus-visible:shadow-[0_0_0_3px_var(--pink-100)]"
                    >
                      <span className="flex items-start justify-between gap-3 text-[17px] font-medium leading-[1.5] text-ink-900 transition-colors duration-150 ease-brand group-hover:text-pink-700">
                        {projectTitle(p, locale)}
                        <span aria-hidden className="shrink-0 text-ink-500 group-hover:text-pink-700">→</span>
                      </span>
                      <span className="mt-1 block text-[15px] leading-[1.6] text-ink-700 line-clamp-2">
                        {projectOutcome(p, locale)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                href={impactHref(selected)}
                className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-[15px] font-medium text-pink-700 transition-colors duration-150 ease-brand hover:text-pink-900 focus-visible:outline-none focus-visible:shadow-[0_0_0_3px_var(--pink-100)]"
              >
                {t.all(list.length)}
                <span aria-hidden>→</span>
              </Link>
            </>
          ) : (
            <>
              <p className="mt-4 max-w-prose text-[17px] leading-[1.7] text-ink-700">{t.open}</p>
              <Link
                href={`${localePath(locale, "/collaborate")}?ref=home-sdg-${selected}`}
                className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-[15px] font-medium text-pink-700 transition-colors duration-150 ease-brand hover:text-pink-900 focus-visible:outline-none focus-visible:shadow-[0_0_0_3px_var(--pink-100)]"
              >
                {t.openCta}
                <span aria-hidden>→</span>
              </Link>
            </>
          )}

          <p className="mt-4 border-t border-ink-100 pt-4">
            <Link
              href={localePath(locale, "/sdg")}
              className="inline-flex min-h-11 items-center gap-1.5 text-[15px] font-medium text-ink-700 transition-colors duration-150 ease-brand hover:text-pink-700 focus-visible:outline-none focus-visible:shadow-[0_0_0_3px_var(--pink-100)]"
            >
              {t.every}
              <span aria-hidden>→</span>
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
