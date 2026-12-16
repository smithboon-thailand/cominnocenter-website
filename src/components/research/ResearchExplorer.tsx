"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { publications, type PublicationType } from "@/data/publications";
import { summaryForPublication } from "@/data/paperSummaries";
import CitationTool from "./CitationTool";
import CiteScoreNote from "./CiteScoreNote";
import PublicationTypeIcon from "./PublicationTypeIcon";
import { paperVideoBySlug } from "@/data/paperVideos";
import Reveal from "@/components/effects/Reveal";
import { stagger } from "@/components/effects/stagger";
import { personName, personOrcidHref, personShortName } from "@/lib/people";
import { localePath, type Locale } from "@/lib/locale";

type ResearchExplorerProps = {
  locale?: Locale;
};

const TYPE_LABEL: Record<PublicationType, Record<Locale, string>> = {
  book: { th: "หนังสือ", en: "Book", zh: "著作" },
  "journal-article": { th: "บทความวารสาร", en: "Journal article", zh: "期刊论文" },
  "book-chapter": { th: "บทในหนังสือ", en: "Book chapter", zh: "书籍章节" },
  "conference-paper": { th: "บทความประชุมวิชาการ", en: "Conference paper", zh: "会议论文" },
};

const TYPE_ORDER: PublicationType[] = ["book", "journal-article", "book-chapter", "conference-paper"];

const COPY = {
  th: {
    filterAuthor: "กรองตามผู้เขียน",
    filterType: "กรองตามประเภท",
    withSummary: "มีบทสรุปภาษาง่าย",
    chartTitle: "ผลงานรายปี",
    chartHint: "กดที่แท่งเพื่อไปยังปีนั้น",
    chartLegendSummary: "มีบทสรุปภาษาง่าย",
    chartLegendOther: "ผลงานอื่น",
    chartBar: (year: number, n: number, withSummary: number) => `ปี ${year}: ${n} รายการ มีบทสรุป ${withSummary} รายการ`,
    hasVideo: "มีวิดีโอ",
    all: "ทั้งหมด",
    showing: (n: number) => `${n} รายการ`,
    expandAll: "กางทุกปี",
    collapseAll: "พับปีก่อนหน้า",
    yearCount: (n: number) => `${n} รายการ`,
    empty: "ไม่พบผลงานตามเงื่อนไขที่เลือก",
    citations: (n: number) => `อ้างอิง ${n} ครั้ง`,
    chapters: (n: number) => `${n} บท`,
    doi: "เปิดผลงานต้นทาง (DOI)",
    index: "เปิดระเบียนในดัชนีวิชาการ",
    selfNote: "ข้อมูลจากโปรไฟล์ ORCID ของผู้เขียน",
    summary: "อ่านบทสรุปภาษาง่าย",
    /* แผนวิจัยยังไม่มีผล ลิงก์จึงต้องไม่สัญญาว่าจะได้อ่าน "บทสรุปของงาน" */
    summaryProtocol: "อ่านสรุปแผนวิจัย",
    summaryArgument: "อ่านสรุปบทความเชิงแนวคิด",
    cite: "อ้างอิงงานนี้",
    citeHide: "ปิดการอ้างอิง",
    provenance:
      "รายการที่มีลิงก์ผ่านการตรวจสอบกับทะเบียน DOI หรือดัชนีวิชาการอิสระแล้วว่าเป็นผลงานของผู้เขียนจริง ส่วนรายการที่ไม่มีลิงก์เป็นข้อมูลที่ผู้เขียนแจ้งไว้ในโปรไฟล์ ORCID ของตนเอง ส่วนใหญ่ตีพิมพ์ในวารสารไทยและเวทีประชุมที่ยังไม่จด DOI",
  },
  en: {
    filterAuthor: "Filter by author",
    filterType: "Filter by type",
    withSummary: "With a plain-language summary",
    chartTitle: "Publications by year",
    chartHint: "Select a bar to jump to that year",
    chartLegendSummary: "With a plain-language summary",
    chartLegendOther: "Other publications",
    chartBar: (year: number, n: number, withSummary: number) => `${year}: ${n} ${n === 1 ? "item" : "items"}, ${withSummary} with a summary`,
    hasVideo: "Video",
    all: "All",
    showing: (n: number) => `${n} ${n === 1 ? "item" : "items"}`,
    expandAll: "Expand all years",
    collapseAll: "Collapse earlier years",
    yearCount: (n: number) => `${n} ${n === 1 ? "item" : "items"}`,
    empty: "No publications match the selected filters",
    citations: (n: number) => `${n} ${n === 1 ? "citation" : "citations"}`,
    chapters: (n: number) => `${n} ${n === 1 ? "chapter" : "chapters"}`,
    doi: "Open the publication (DOI)",
    index: "Open the record in an academic index",
    selfNote: "From the author's ORCID profile",
    summary: "Read the plain-language summary",
    summaryProtocol: "Read the study-protocol summary",
    summaryArgument: "Read the conceptual-article summary",
    cite: "Cite this",
    citeHide: "Hide citation",
    provenance:
      "Linked entries have been checked against the DOI registry or an independent academic index to confirm the authorship. Entries without a link come from the author's own ORCID profile — mostly Thai journals and conference venues that do not register DOIs.",
  },
  zh: {
    filterAuthor: "按作者筛选",
    filterType: "按类型筛选",
    withSummary: "附通俗摘要",
    chartTitle: "历年成果",
    chartHint: "点击柱形可跳转到该年份",
    chartLegendSummary: "附通俗摘要",
    chartLegendOther: "其他成果",
    chartBar: (year: number, n: number, withSummary: number) => `${year} 年：${n} 项，其中 ${withSummary} 项附摘要`,
    hasVideo: "含视频",
    all: "全部",
    showing: (n: number) => `${n} 项`,
    expandAll: "展开全部年份",
    collapseAll: "收起较早年份",
    yearCount: (n: number) => `${n} 项`,
    empty: "没有符合所选条件的成果",
    citations: (n: number) => `被引 ${n} 次`,
    chapters: (n: number) => `${n} 章`,
    doi: "打开原文（DOI）",
    index: "打开学术索引中的记录",
    selfNote: "来自作者的 ORCID 个人资料",
    /* หน้าบทสรุปยังไม่มีฉบับจีน — สามค่านี้มีไว้ให้ชนิดครบ แต่หน้าจีนไม่แสดงลิงก์บทสรุป */
    summary: "阅读通俗摘要",
    summaryProtocol: "阅读研究方案摘要",
    summaryArgument: "阅读理论文章摘要",
    cite: "引用本文",
    citeHide: "收起引用",
    provenance:
      "带链接的条目已与 DOI 登记机构或独立学术索引核对，确认作者身份属实。无链接的条目来自作者本人的 ORCID 个人资料——大多发表于尚未注册 DOI 的泰国期刊与会议。",
  },
} as const;

/**
 * รายการผลงานวิชาการทั้งหมดของศูนย์ฯ — กรองตามผู้เขียน/ประเภท จัดกลุ่มตามปี
 * ข้อมูลจาก src/data/publications.ts (ORCID + Crossref ผ่าน scripts/fetch-publications.mjs)
 * หน้านี้ไม่ใช้สี SDG — ใช้ Ink + ชมพูสำหรับ action ตาม BRAND PART H
 */
export default function ResearchExplorer({ locale = "th" }: ResearchExplorerProps) {
  const t = COPY[locale];
  const [author, setAuthor] = useState<string | null>(null);
  const [type, setType] = useState<PublicationType | null>(null);
  const [onlySummary, setOnlySummary] = useState(false);
  /** เปิดแผงอ้างอิงได้ทีละรายการ — mount เฉพาะอันที่กด ไม่ใช่ทั้ง 46 รายการ */
  const [citeFor, setCiteFor] = useState<string | null>(null);

  /**
   * ตรรกะอยู่ที่ `@/lib/people` เพราะคนของศูนย์ฯ กระจายอยู่สามไฟล์
   * ถ้าค้นแค่ `leadership` ผู้เขียนที่อยู่ไฟล์อื่นจะถูกพิมพ์เป็น slug ดิบ
   */
  const authorName = (slug: string) => personName(slug, locale);
  const orcidHref = (slugs: string[]) => personOrcidHref(slugs);
  const shortName = (slug: string) => personShortName(slug, locale);

  /**
   * รายชื่อผู้เขียนบน chip มาจาก**ผลงานจริง** ไม่ใช่จากรายชื่อผู้บริหารสามคน
   *
   * เดิมวนจาก `leadership` ซึ่งมีแค่สามคน พอเพิ่มผู้เขียนใหม่เข้าทะเบียนของ
   * `fetch-publications.mjs` ผลงานของท่านจึงขึ้นในรายการแต่**กรองด้วย chip ไม่ได้เลย**
   * เพราะไม่มีปุ่มของท่าน — เรียงตามจำนวนผลงานมากไปน้อยเพื่อให้ลำดับคงที่ทุก build
   */
  const authorSlugs = useMemo(() => {
    const count = new Map<string, number>();
    for (const p of publications) {
      for (const slug of p.authors) count.set(slug, (count.get(slug) ?? 0) + 1);
    }
    return [...count.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([slug]) => slug);
  }, []);

  /**
   * บทสรุปของผลงานชิ้นนั้น**ในภาษาของหน้านี้** — หน้าจีนนับเฉพาะรายการที่มีฉบับจีน
   * ใช้ที่เดียวทั้งตัวกรอง กราฟรายปี ภาพย่อ และลิงก์ จึงไม่มีทางที่สี่จุดนี้จะนับไม่ตรงกัน
   */
  const summaryOf = (p: (typeof publications)[number]) => {
    const found = summaryForPublication(p);
    return found && (locale !== "zh" || found.zh) ? found : undefined;
  };
  const summaryTotal = useMemo(
    () => publications.filter((p) => summaryOf(p)).length,
    // eslint-disable-next-line react-hooks/exhaustive-deps -- ขึ้นกับ locale อย่างเดียว
    [locale]
  );

  const filtered = useMemo(
    () =>
      publications.filter(
        (p) =>
          (!author || p.authors.includes(author)) &&
          (!type || p.type === type) &&
          (!onlySummary || summaryOf(p))
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- summaryOf ขึ้นกับ locale อย่างเดียว
    [author, type, onlySummary, locale]
  );

  /**
   * กราฟรายปี — นับจาก `filtered` จึงขยับตามตัวกรองทุกตัว ทุกปีในช่วงมีแท่งของตัวเอง
   * (ปีที่ไม่มีผลงานเป็นช่องว่าง ไม่ข้ามปี) เพื่อให้แกนเวลาอ่านเป็นเส้นตรง
   */
  const chart = useMemo(() => {
    const years = publications.map((p) => p.year);
    const from = Math.min(...years);
    const to = Math.max(...years);
    const rows: { year: number; total: number; withSummary: number }[] = [];
    for (let y = from; y <= to; y++) rows.push({ year: y, total: 0, withSummary: 0 });
    for (const p of filtered) {
      const row = rows[p.year - from];
      row.total += 1;
      if (summaryOf(p)) row.withSummary += 1;
    }
    return { rows, max: Math.max(1, ...rows.map((r) => r.total)) };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- summaryOf ขึ้นกับ locale อย่างเดียว
  }, [filtered, locale]);

  const byYear = useMemo(() => {
    const groups = new Map<number, typeof publications>();
    for (const p of filtered) {
      const list = groups.get(p.year) || [];
      list.push(p);
      groups.set(p.year, list);
    }
    return [...groups.entries()].sort((a, b) => b[0] - a[0]);
  }, [filtered]);

  /**
   * พับตามปี (ธ.ค. 2569) — เดิมกางครบ 91 รายการ หน้านี้ยาว 30 จอมือถือ
   * ค่าเริ่มต้น: กางสองปีล่าสุด ที่เหลือพับเป็นหัวปี + จำนวนรายการ
   * เมื่อกรองด้วยผู้เขียน/ประเภท รายการสั้นลงมากแล้ว จึงกางทุกปีให้เห็นผลกรองทันที
   * รายการที่พับซ่อนด้วย class `hidden` ไม่ถอดออกจาก DOM — HTML ที่ build ยังมีครบทุกรายการ
   * (ลิงก์บทสรุป · ตัวตรวจ check:routes · บอต อ่านได้เหมือนเดิม)
   */
  const [openYears, setOpenYears] = useState<Set<number> | "all" | "default">("default");
  const filtering = author !== null || type !== null || onlySummary;
  const isYearOpen = (year: number, index: number) =>
    filtering || openYears === "all" || (openYears === "default" ? index < 2 : openYears.has(year));
  const toggleYear = (year: number) => {
    const current = new Set(byYear.filter(([y], i) => isYearOpen(y, i)).map(([y]) => y));
    if (current.has(year)) current.delete(year);
    else current.add(year);
    setOpenYears(current);
  };
  const allOpen = byYear.every(([y], i) => isYearOpen(y, i));

  /** กดแท่งในกราฟ → กางปีนั้นแล้วเลื่อนไปที่หัวปี */
  const jumpToYear = (year: number) => {
    if (!filtering) {
      const current = new Set(byYear.filter(([y], i) => isYearOpen(y, i)).map(([y]) => y));
      current.add(year);
      setOpenYears(current);
    }
    requestAnimationFrame(() => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      document
        .getElementById(`pub-year-head-${year}`)
        ?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    });
  };

  const chip = (active: boolean) =>
    `inline-flex min-h-11 items-center rounded-full border px-4 py-1.5 text-[14px] font-medium leading-[1.4] md:min-h-0 md:px-3.5 md:text-[13px]
     transition-colors duration-150 ease-brand
     focus-visible:outline-none focus-visible:shadow-[0_0_0_3px_var(--pink-100)] ${
       active
         ? "border-ink-900 bg-ink-900 text-white"
         : "border-ink-300 bg-white text-ink-700 hover:border-ink-500 hover:text-ink-900"
     }`;

  return (
    <div>
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-[13px] leading-[1.4] text-ink-500">{t.filterAuthor}</span>
          <button type="button" onClick={() => setAuthor(null)} className={chip(author === null)}>
            {t.all}
          </button>
          {authorSlugs.map((slug) => (
            <button
              key={slug}
              type="button"
              onClick={() => setAuthor(author === slug ? null : slug)}
              className={chip(author === slug)}
              aria-pressed={author === slug}
            >
              {shortName(slug)}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-[13px] leading-[1.4] text-ink-500">{t.filterType}</span>
          <button type="button" onClick={() => setType(null)} className={chip(type === null)}>
            {t.all}
          </button>
          {TYPE_ORDER.map((key) => {
            const count = publications.filter((p) => p.type === key).length;
            if (count === 0) return null;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setType(type === key ? null : key)}
                className={chip(type === key)}
                aria-pressed={type === key}
              >
                <PublicationTypeIcon type={key} className="-ml-1 mr-1.5 h-5 w-5 shrink-0" />
                {TYPE_LABEL[key][locale]}
                <span className="ml-1.5 text-ink-500">{count}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setOnlySummary(!onlySummary)}
            className={chip(onlySummary)}
            aria-pressed={onlySummary}
          >
            {t.withSummary}
            <span className="ml-1.5 text-ink-500">{summaryTotal}</span>
          </button>
        </div>
      </div>

      {/* กราฟผลงานรายปี — ตัวเลขทุกค่าอยู่ใน aria-label ของแท่งและในหัวปีด้านล่าง ไม่มีข้อมูลที่ต้องชี้เมาส์ถึงจะเห็น */}
      <figure className="mt-8 rounded-lg border border-ink-300 bg-white p-5 md:p-6">
        <figcaption className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <span className="text-[15px] font-medium leading-[1.4] text-ink-900">{t.chartTitle}</span>
          <span className="text-[13px] leading-[1.4] text-ink-500">{t.chartHint}</span>
        </figcaption>
        <div className="mt-5 flex h-36 items-end gap-[3px] md:gap-1.5">
          {chart.rows.map((r) => {
            const h = (r.total / chart.max) * 100;
            const hs = r.total ? (r.withSummary / r.total) * 100 : 0;
            return (
              <button
                key={r.year}
                type="button"
                disabled={r.total === 0}
                onClick={() => jumpToYear(r.year)}
                aria-label={t.chartBar(r.year, r.total, r.withSummary)}
                className="group relative flex h-full min-w-0 flex-1 flex-col justify-end focus-visible:outline-none"
              >
                <span
                  aria-hidden
                  className="mb-1 text-center text-[12px] leading-none text-ink-500 tabular-nums group-hover:text-ink-900 max-md:hidden"
                >
                  {r.total || ""}
                </span>
                <span
                  aria-hidden
                  style={{ height: `${h}%` }}
                  className="research-bar flex w-full flex-col justify-end overflow-hidden rounded-t-[3px] bg-ink-300 transition-[background-color,box-shadow] duration-150 ease-brand group-hover:shadow-[0_0_0_2px_var(--pink-500)] group-focus-visible:shadow-[0_0_0_3px_var(--pink-100),0_0_0_2px_var(--pink-500)]"
                >
                  <span style={{ height: `${hs}%` }} className="block w-full bg-ink-900" />
                </span>
              </button>
            );
          })}
        </div>
        <div aria-hidden className="mt-2 flex gap-[3px] border-t border-ink-300 pt-1.5 md:gap-1.5">
          {chart.rows.map((r, i) => (
            <span
              key={r.year}
              className={`min-w-0 flex-1 text-center text-[12px] leading-none text-ink-500 tabular-nums ${
                (chart.rows.length - 1 - i) % 2 ? "max-md:invisible" : ""
              }`}
            >
              <span className="md:hidden">{`’${String(r.year).slice(2)}`}</span>
              <span className="max-md:hidden">{r.year}</span>
            </span>
          ))}
        </div>
        <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-[13px] leading-[1.4] text-ink-700">
          <li className="flex items-center gap-2">
            <span aria-hidden className="h-3 w-3 rounded-[2px] bg-ink-900" />
            {t.chartLegendSummary}
          </li>
          <li className="flex items-center gap-2">
            <span aria-hidden className="h-3 w-3 rounded-[2px] bg-ink-300" />
            {t.chartLegendOther}
          </li>
        </ul>
      </figure>

      {/* บอกที่มาของหลักฐานตรงๆ — ผู้อ่านงานวิชาการต้องรู้ว่าอะไรตรวจสอบได้แค่ไหน */}
      <p className="mt-6 max-w-prose text-[13px] leading-[1.6] text-ink-500">{t.provenance}</p>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <p aria-live="polite" className="text-[14px] leading-[1.4] text-ink-500 md:text-[13px]">
          {t.showing(filtered.length)}
        </p>
        {!filtering && byYear.length > 2 ? (
          <button
            type="button"
            onClick={() => setOpenYears(allOpen ? "default" : "all")}
            className="inline-flex min-h-11 items-center text-[15px] font-medium text-pink-700 transition-colors duration-150 ease-brand hover:text-pink-900 focus-visible:outline-none focus-visible:shadow-[0_0_0_3px_var(--pink-100)] md:min-h-0"
          >
            {allOpen ? t.collapseAll : t.expandAll}
          </button>
        ) : null}
      </div>

      {filtered.length === 0 ? (
        <p className="mt-10 text-[17px] leading-[1.7] text-ink-700">{t.empty}</p>
      ) : (
        <div className="mt-6 flex flex-col gap-4">
          {/* ปรากฏทีละกลุ่มปี ไม่ใช่ทีละแถว — 72 แถวจะกินตัวสังเกตการณ์เกินจำเป็น
              และจังหวะ "ปีละระลอก" อ่านง่ายกว่าแถวละระลอกในรายการยาวขนาดนี้ */}
          {byYear.map(([year, items], gi) => (
            <Reveal key={year} as="section" delay={stagger(gi)}>
              <h2 className="text-h3-m md:text-h3 text-ink-900">
                <button
                  type="button"
                  onClick={() => toggleYear(year)}
                  aria-expanded={isYearOpen(year, gi)}
                  aria-controls={`pub-year-${year}`}
                  id={`pub-year-head-${year}`}
                  disabled={filtering}
                  className="flex min-h-12 w-full items-center justify-between gap-4 border-b border-ink-300 py-2 text-left transition-colors duration-150 ease-brand hover:text-pink-700 focus-visible:outline-none focus-visible:shadow-[0_0_0_3px_var(--pink-100)] disabled:hover:text-ink-900 scroll-mt-28"
                >
                  <span>{year}</span>
                  <span className="flex items-center gap-3 text-[14px] font-normal leading-[1.4] text-ink-500">
                    {t.yearCount(items.length)}
                    {filtering ? null : (
                      <svg
                        aria-hidden
                        viewBox="0 0 20 20"
                        className={`h-5 w-5 transition-transform duration-150 ease-brand motion-reduce:transition-none ${
                          isYearOpen(year, gi) ? "rotate-180" : ""
                        }`}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      >
                        <path d="M5 7.5l5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                  </span>
                </button>
              </h2>
              <ul
                id={`pub-year-${year}`}
                // ซ่อนด้วย class ไม่ใช่ attribute hidden — display:flex ของ Tailwind ชนะ [hidden] ของเบราว์เซอร์
                className={`flex-col divide-y divide-ink-100 ${isYearOpen(year, gi) ? "flex" : "hidden"}`}
              >
                {items.map((p) => (
                  <li key={`${p.doi || p.title}-${p.year}`} className="flex gap-4 py-4 md:gap-5">
                    {(() => {
                      /* ภาพย่อ: ภาพประจำบทสรุปถ้ามี ไม่มีก็เป็นแผ่นไอคอนประเภทผลงาน — ทุกแถวมีจุดพักสายตา
                         ลิงก์ภาพซ้ำกับลิงก์ "อ่านบทสรุป" ในแถวเดียวกัน จึงเอาออกจากลำดับแท็บและตัวอ่านจอ */
                      const s = summaryOf(p);
                      const box =
                        "relative aspect-[16/9] w-24 shrink-0 self-start overflow-hidden rounded-md border border-ink-300 sm:w-32 md:w-40";
                      if (!s) {
                        return (
                          <span aria-hidden className={`${box} hidden items-center justify-center bg-ink-100 sm:flex`}>
                            <PublicationTypeIcon type={p.type} className="h-7 w-7 md:h-9 md:w-9" />
                          </span>
                        );
                      }
                      const video = locale === "zh" ? undefined : paperVideoBySlug(s.slug)?.[locale];
                      return (
                        <Link
                          href={`${localePath(locale, "/research")}/${s.slug}`}
                          tabIndex={-1}
                          aria-hidden
                          title={s.kind === "protocol" ? t.summaryProtocol : s.kind === "argument" ? t.summaryArgument : t.summary}
                          className={`${box} block group/thumb bg-ink-0`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element -- ไฟล์ 800px ขนาดเฉลี่ย 9 KB ใช้ตรงๆ */}
                          <img
                            src={`/images/research/summaries/${s.slug}-800.webp`}
                            alt=""
                            width={800}
                            height={450}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover transition-transform duration-300 ease-brand group-hover/thumb:scale-105 motion-reduce:transition-none"
                          />
                          {video?.youtubeId ? (
                            <span className="absolute bottom-1 left-1 flex h-5 w-5 items-center justify-center rounded-full bg-ink-900 text-white md:h-6 md:w-6">
                              <svg viewBox="0 0 12 12" className="h-2.5 w-2.5" fill="currentColor">
                                <path d="M3 1.500v9L10.500 6Z" />
                              </svg>
                            </span>
                          ) : null}
                        </Link>
                      );
                    })()}
                    <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-ink-100 py-0.5 pl-1.5 pr-2.5 text-[13px] font-medium leading-[1.4] text-ink-700">
                        <PublicationTypeIcon type={p.type} className="h-4 w-4 shrink-0" />
                        {TYPE_LABEL[p.type][locale]}
                      </span>
                      {(() => {
                        const s = summaryOf(p);
                        const video = s && locale !== "zh" ? paperVideoBySlug(s.slug)?.[locale] : undefined;
                        return video?.youtubeId ? (
                          <span className="inline-flex items-center gap-1 text-[13px] leading-[1.4] text-ink-500">
                            <svg aria-hidden viewBox="0 0 12 12" className="h-2.5 w-2.5" fill="currentColor">
                              <path d="M3 1.500v9L10.500 6Z" />
                            </svg>
                            {t.hasVideo}
                          </span>
                        ) : null;
                      })()}
                      {p.chapters ? (
                        <span className="text-[13px] leading-[1.4] text-ink-500">
                          {t.chapters(p.chapters)}
                        </span>
                      ) : null}
                      {p.citations ? (
                        <span className="text-[13px] leading-[1.4] text-ink-500">
                          {t.citations(p.citations)}
                        </span>
                      ) : null}
                    </div>

                    {(() => {
                      const href = p.doi ? `https://doi.org/${p.doi}` : p.indexUrl;
                      return (
                        <h3 className="mt-1.5 text-[17px] font-medium leading-[1.6] text-ink-900">
                          {href ? (
                            <a
                              href={href}
                              target="_blank"
                              rel="noopener noreferrer"
                              title={p.doi ? t.doi : t.index}
                              className="-my-2 block py-2 md:my-0 md:inline md:py-0 transition-colors duration-150 ease-brand hover:text-pink-700
                                focus-visible:outline-none focus-visible:shadow-[0_0_0_3px_var(--pink-100)]"
                            >
                              {p.title}
                            </a>
                          ) : (
                            p.title
                          )}
                        </h3>
                      );
                    })()}

                    <p className="mt-1 text-[15px] leading-[1.6] text-ink-500">
                      {p.venue}
                      {p.venue && " · "}
                      {p.authors.map(authorName).join(", ")}
                      {/* ที่มาของหลักฐาน — ผู้อ่านต้องแยกออกว่ารายการไหนตรวจสอบออนไลน์ได้
                          รายการที่ยังไม่มีดัชนีอิสระ ให้ลิงก์ไประเบียน ORCID ต้นทางแทน */}
                      {p.verified === "self" &&
                        (() => {
                          const href = orcidHref(p.authors);
                          return (
                            <>
                              {" · "}
                              {href ? (
                                <a
                                  href={href}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-ink-500 underline decoration-ink-300 underline-offset-2
                                    transition-colors duration-150 ease-brand hover:text-pink-700
                                    focus-visible:outline-none focus-visible:shadow-[0_0_0_3px_var(--pink-100)]"
                                >
                                  {t.selfNote}
                                </a>
                              ) : (
                                <span className="text-ink-300">{t.selfNote}</span>
                              )}
                            </>
                          );
                        })()}
                    </p>

                    <CiteScoreNote venue={p.venue} locale={locale} />

                    {/* งานที่มีหน้าบทสรุปภาษาง่ายของเราเอง — ลิงก์เข้าเว็บ ไม่ใช่ออกไป DOI
                        ให้ผู้อ่านที่ไม่เปิดไฟล์วารสารยังได้เนื้อหาของงานชิ้นนั้น */}
                    {(() => {
                      /**
                       * ฉบับจีนของบทสรุปทยอยแปลเป็นชุด (field `zh` ใน paperSummaries.ts) —
                       * หน้าจีนจึงลิงก์ไป /zh/research/<slug> เฉพาะรายการที่มีฉบับจีนแล้ว
                       * รายการอื่นไม่มีลิงก์ ผู้อ่านจีนยังเปิดต้นฉบับผ่าน DOI จากชื่อเรื่องได้ตามปกติ
                       */
                      const summary = summaryOf(p);
                      const key = p.doi || p.indexUrl || `${p.title}-${p.year}`;
                      const base = localePath(locale, "/research");
                      const open = citeFor === key;
                      return (
                        <>
                          <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-2">
                            {summary ? (
                              <Link
                                href={`${base}/${summary.slug}`}
                                className="inline-flex min-h-11 items-center gap-1.5 text-[15px] font-medium leading-[1.6] md:min-h-0
                                  text-pink-500 transition-colors duration-150 ease-brand hover:text-pink-700
                                  focus-visible:outline-none focus-visible:shadow-[0_0_0_3px_var(--pink-100)]"
                              >
                                {summary.kind === "protocol"
                                  ? t.summaryProtocol
                                  : summary.kind === "argument"
                                    ? t.summaryArgument
                                    : t.summary}
                                <span aria-hidden="true">→</span>
                              </Link>
                            ) : null}
                            {/* มีเฉพาะรายการที่ทะเบียนให้ข้อมูลบรรณานุกรมครบ ไม่เดาให้ */}
                            {p.citation ? (
                              <button
                                type="button"
                                onClick={() => setCiteFor(open ? null : key)}
                                aria-expanded={open}
                                className="inline-flex min-h-11 items-center gap-1.5 text-[15px] font-medium leading-[1.6] md:min-h-0
                                  text-pink-500 transition-colors duration-150 ease-brand hover:text-pink-700
                                  focus-visible:outline-none focus-visible:shadow-[0_0_0_3px_var(--pink-100)]"
                              >
                                {open ? t.citeHide : t.cite}
                                <span aria-hidden="true">{open ? "\u2212" : "+"}</span>
                              </button>
                            ) : null}
                          </div>
                          {open && p.citation ? (
                            <CitationTool publication={p} citation={p.citation} locale={locale} compact />
                          ) : null}
                        </>
                      );
                    })()}
                    </div>
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
}
