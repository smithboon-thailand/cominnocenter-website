"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { serviceStages, getServiceByKey } from "@/data/services";
import { getProjectBySlug } from "@/data/projects";
import { localePath, type Locale } from "@/lib/locale";
import { projectTitle } from "@/lib/projectCopy";
import { trackEvent } from "@/lib/track";

/** ช่วงเวลาที่อยากเริ่ม — คีย์ชุดนี้ ContactForm ใช้ตรวจค่าที่รับจาก URL ด้วย (WHEN_KEYS) */
export const WHEN_KEYS = ["soon", "quarter", "exploring"] as const;
export type WhenKey = (typeof WHEN_KEYS)[number];

export const WHEN_LABEL: Record<Locale, Record<WhenKey, string>> = {
  th: { soon: "ภายใน 1 เดือน", quarter: "ใน 1–3 เดือน", exploring: "ยังสำรวจอยู่ ยังไม่มีกำหนด" },
  en: { soon: "Within a month", quarter: "In one to three months", exploring: "Still exploring, no date yet" },
  zh: { soon: "一个月内", quarter: "一至三个月内", exploring: "仍在了解，尚无时间表" },
};

const COPY = {
  th: {
    kicker: "ตัวช่วยหาบริการ",
    title: "ตอบสามข้อ แล้วดูว่าบริการไหนตรงกับโจทย์ของคุณ",
    step: (n: number) => `ข้อ ${n} จาก 3`,
    q1: "ตอนนี้โจทย์ของคุณอยู่ช่วงไหน",
    q2: "อยากได้อะไรเป็นหลัก",
    q3: "อยากเริ่มเมื่อไร",
    back: "ย้อนกลับ",
    restart: "เริ่มใหม่",
    resultKicker: "บริการที่ตรงกับโจทย์ของคุณ",
    examples: "ผลงานจริงที่ใช้บริการนี้",
    cta: "ส่งโจทย์นี้ให้ทีม",
    ctaNote: "เราเติมบริการและช่วงเวลาที่คุณเลือกไว้ในฟอร์มให้แล้ว",
    more: "ดูรายละเอียดบริการทั้งหมดด้านล่าง",
  },
  en: {
    kicker: "Service finder",
    title: "Answer three questions to see which service fits your brief",
    step: (n: number) => `Question ${n} of 3`,
    q1: "Where is your brief right now?",
    q2: "What do you mainly need?",
    q3: "When would you like to start?",
    back: "Back",
    restart: "Start over",
    resultKicker: "The service that fits your brief",
    examples: "Delivered projects that used this service",
    cta: "Send this brief to the team",
    ctaNote: "The service and timing you chose are already filled in on the form",
    more: "See all services in detail below",
  },
  zh: {
    kicker: "服务匹配",
    title: "回答三个问题，看看哪项服务适合您的需求",
    step: (n: number) => `第 ${n} 题，共 3 题`,
    q1: "您的需求目前处于哪个阶段？",
    q2: "您最需要的是什么？",
    q3: "您希望何时开始？",
    back: "上一步",
    restart: "重新开始",
    resultKicker: "适合您需求的服务",
    examples: "采用过这项服务的实际项目",
    cta: "把这个需求发给团队",
    ctaNote: "您选择的服务和时间已为您填入表单",
    more: "在下方查看全部服务详情",
  },
} as const;

const optionClass =
  "paper-card flex min-h-[4.5rem] w-full flex-col justify-center gap-1 rounded-lg border border-ink-300 bg-white px-5 py-4 text-left " +
  "transition-colors duration-150 ease-brand hover:border-pink-700 " +
  "focus-visible:outline-none focus-visible:shadow-[0_0_0_3px_var(--pink-100)]";

/**
 * ตัวช่วยหาบริการ (ช่วงที่ 4 · ธ.ค. 2569) — สามคำถาม → บริการ + ผลงานจริง + ฟอร์มติดต่อที่เติมให้แล้ว
 *
 * **ทุกตัวเลือกและทุกคำแนะนำมาจาก `services.ts`** (4 ช่วง · 9 บริการ · `projectSlugs`) ไม่มีตรรกะ
 * จับคู่ที่แต่งขึ้นเอง: ข้อ 1 เลือกช่วง ข้อ 2 เลือกบริการในช่วงนั้น ผลลัพธ์จึงเป็นบริการที่ผู้ใช้เลือกเอง
 * พร้อมหลักฐานที่ผูกไว้ในข้อมูลอยู่แล้ว — เพิ่มบริการหรือโครงการใน data แล้วตัวช่วยนี้ตามเองทันที
 *
 * ข้อ 3 (ช่วงเวลา) ไม่เปลี่ยนคำแนะนำ มีไว้ส่งต่อให้ทีมผ่านฟอร์มติดต่อ:
 * ปุ่มท้ายพาไป /collaborate?ref=finder&service=…&when=… แล้ว ContactForm อ่านค่าไปเติมให้
 * (ตรวจกับรายการคีย์ตายตัวก่อนใช้ ไม่เชื่อข้อความจาก URL)
 */
export default function ServiceFinder({ locale = "th" }: { locale?: Locale }) {
  const t = COPY[locale];
  const [stageKey, setStageKey] = useState<string | null>(null);
  const [serviceKey, setServiceKey] = useState<string | null>(null);
  const [when, setWhen] = useState<WhenKey | null>(null);
  const box = useRef<HTMLDivElement>(null);

  const stage = serviceStages.find((s) => s.key === stageKey);
  const service = serviceKey ? getServiceByKey(serviceKey) : undefined;
  const step = !stage ? 1 : !service ? 2 : !when ? 3 : 4;

  const pick = <L extends { th: string; en: string; zh: string }>(o: L) => o[locale];
  const stageTitle = (s: (typeof serviceStages)[number]) => pick({ th: s.titleTh, en: s.titleEn, zh: s.titleZh });
  const stageTagline = (s: (typeof serviceStages)[number]) =>
    pick({ th: s.taglineTh, en: s.taglineEn, zh: s.taglineZh });
  const serviceTitle = (s: NonNullable<typeof service>) => pick({ th: s.titleTh, en: s.title, zh: s.titleZh });
  const serviceDesc = (s: NonNullable<typeof service>) => pick({ th: s.descTh, en: s.descEn, zh: s.descZh });

  /** เปลี่ยนขั้นแล้วพาโฟกัสกลับมาที่กล่อง — ผู้ใช้คีย์บอร์ด/โปรแกรมอ่านจอจะได้ยินคำถามข้อใหม่ */
  const advance = (fn: () => void) => {
    fn();
    window.requestAnimationFrame(() => box.current?.focus());
  };

  const restart = () =>
    advance(() => {
      setStageKey(null);
      setServiceKey(null);
      setWhen(null);
    });

  const back = () =>
    advance(() => {
      if (step === 4) setWhen(null);
      else if (step === 3) setServiceKey(null);
      else if (step === 2) setStageKey(null);
    });

  const question = step === 1 ? t.q1 : step === 2 ? t.q2 : t.q3;

  return (
    <div className="rounded-lg border border-ink-300 bg-ink-0 p-6 md:p-10">
      <p className="text-[13px] font-medium leading-[1.4] tracking-[0.12em] text-pink-500">{t.kicker}</p>
      <h2 className="mt-2 max-w-2xl text-h3-m text-ink-900 md:text-h3">{t.title}</h2>

      {/* แถบสามขั้น — ขั้นที่ผ่านแล้วเป็นสีชมพู */}
      <div className="mt-6 flex gap-2" aria-hidden>
        {[1, 2, 3].map((n) => (
          <span
            key={n}
            className={`h-1 flex-1 rounded-full transition-colors duration-300 ease-brand motion-reduce:transition-none ${
              step > n ? "bg-pink-500" : step === n ? "bg-pink-300" : "bg-ink-100"
            }`}
          />
        ))}
      </div>

      <div ref={box} tabIndex={-1} aria-live="polite" className="mt-6 focus-visible:outline-none">
        {step < 4 ? (
          <>
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
              <p className="text-[17px] font-medium leading-[1.6] text-ink-900">{question}</p>
              <p className="text-[14px] leading-[1.4] text-ink-500">{t.step(step)}</p>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {step === 1 &&
                serviceStages.map((s) => (
                  <button key={s.key} type="button" onClick={() => advance(() => setStageKey(s.key))} className={optionClass}>
                    <span className="text-[17px] font-medium leading-[1.4] text-ink-900">{stageTitle(s)}</span>
                    <span className="text-[15px] leading-[1.5] text-ink-700">{stageTagline(s)}</span>
                  </button>
                ))}
              {step === 2 &&
                stage?.serviceKeys.map((key) => {
                  const s = getServiceByKey(key);
                  if (!s) return null;
                  return (
                    <button key={key} type="button" onClick={() => advance(() => setServiceKey(key))} className={optionClass}>
                      <span className="text-[17px] font-medium leading-[1.4] text-ink-900">{serviceTitle(s)}</span>
                      <span className="text-[15px] leading-[1.5] text-ink-700">{serviceDesc(s)}</span>
                    </button>
                  );
                })}
              {step === 3 &&
                WHEN_KEYS.map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() =>
                      advance(() => {
                        setWhen(key);
                        // ส่งเฉพาะคีย์จากรายการตายตัวของเราเอง ไม่มีข้อมูลระบุตัวบุคคล
                        if (serviceKey) trackEvent("service_finder", { service: serviceKey, when: key, locale });
                      })
                    }
                    className={optionClass}
                  >
                    <span className="text-[17px] font-medium leading-[1.4] text-ink-900">{WHEN_LABEL[locale][key]}</span>
                  </button>
                ))}
            </div>

            {step > 1 ? (
              <button
                type="button"
                onClick={back}
                className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-[15px] font-medium text-ink-700 transition-colors duration-150 ease-brand hover:text-pink-700 focus-visible:outline-none focus-visible:shadow-[0_0_0_3px_var(--pink-100)]"
              >
                <span aria-hidden>←</span>
                {t.back}
              </button>
            ) : null}
          </>
        ) : service && when ? (
          <div>
            <p className="text-[14px] leading-[1.4] text-ink-500">{t.resultKicker}</p>
            <p className="mt-1 text-h2-m text-ink-900 md:text-h2">{serviceTitle(service)}</p>
            <p className="mt-2 max-w-prose text-[17px] leading-[1.7] text-ink-700">{serviceDesc(service)}</p>

            {service.projectSlugs.length > 0 ? (
              <div className="mt-6">
                <p className="text-[15px] font-medium leading-[1.6] text-ink-900">{t.examples}</p>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {/* สูงสุด 4 โครงการ — บริการอบรมมี 11 โครงการ ถ้าแสดงครบ ปุ่มส่งโจทย์จะถูกดันลงไปสองจอมือถือ
                      รายการเต็มอยู่ในการ์ดบริการด้านล่างอยู่แล้ว */}
                  {service.projectSlugs.slice(0, 4).map((slug) => {
                    const project = getProjectBySlug(slug);
                    if (!project) return null;
                    return (
                      <li key={slug}>
                        <Link
                          href={localePath(locale, `/impact/${slug}`)}
                          className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-ink-300 bg-white px-4 text-[15px] leading-[1.4] text-ink-900 transition-colors duration-150 ease-brand hover:border-pink-700 hover:text-pink-700 focus-visible:outline-none focus-visible:shadow-[0_0_0_3px_var(--pink-100)]"
                        >
                          {projectTitle(project, locale)}
                          <span aria-hidden>→</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : null}

            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
              <Link
                href={`${localePath(locale, "/collaborate")}?ref=finder&service=${service.key}&when=${when}#contact-form`}
                className="inline-flex h-11 items-center justify-center rounded bg-pink-700 px-6 text-[15px] font-medium text-white transition-colors duration-150 ease-brand hover:bg-pink-900 focus-visible:outline-none focus-visible:shadow-[0_0_0_3px_var(--pink-100)]"
              >
                {t.cta}
              </Link>
              <button
                type="button"
                onClick={restart}
                className="inline-flex min-h-11 items-center text-[15px] font-medium text-ink-700 transition-colors duration-150 ease-brand hover:text-pink-700 focus-visible:outline-none focus-visible:shadow-[0_0_0_3px_var(--pink-100)]"
              >
                {t.restart}
              </button>
            </div>
            <p className="mt-3 text-[14px] leading-[1.6] text-ink-500">{t.ctaNote}</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
