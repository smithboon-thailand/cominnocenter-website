import SectionHeader from "@/components/ui/SectionHeader";
import ConnectionMap from "./ConnectionMap";
import { buildConnectionMap } from "@/lib/connectionMap";
import type { Locale } from "@/lib/locale";

const COPY = {
  th: {
    eyebrow: "ภาพรวม",
    title: "แผนที่เครือข่ายความร่วมมือ",
    lede: "บริการของเราถูกใช้ในโครงการใด และโครงการนั้นตอบเป้าหมายการพัฒนาที่ยั่งยืนข้อไหน เลือกจุดใดก็ได้เพื่อดูเส้นทางที่เชื่อมกัน",
    note: "เส้นเชื่อมทั้งหมดมาจากข้อมูลโครงการบนเว็บนี้ โครงการที่ยังไม่ได้ระบุบริการจะเชื่อมกับเป้าหมายเท่านั้น",
  },
  en: {
    eyebrow: "Overview",
    title: "Collaboration network map",
    lede: "Which of our services went into which project, and which Sustainable Development Goals each project serves. Select any point to trace its connections.",
    note: "Every link comes from the project records on this site. Projects with no service recorded yet connect to goals only.",
  },
  zh: {
    eyebrow: "总览",
    title: "合作网络图",
    lede: "我们的各项服务用于哪些项目，这些项目又对应哪些可持续发展目标。点选任意一项，即可查看与之相连的路径。",
    note: "所有连线均来自本网站的项目数据。尚未记录所用服务的项目，仅与目标相连。",
  },
} as const;

/** ส่วน "แผนที่เครือข่ายความร่วมมือ" บนหน้า /impact สามภาษา — ข้อมูลประกอบตอน build */
export default function ConnectionMapSection({ locale }: { locale: Locale }) {
  const t = COPY[locale];
  return (
    <section className="border-t border-ink-300 bg-white">
      <div className="mx-auto max-w-7xl px-6 py-16 md:py-24">
        <SectionHeader eyebrow={t.eyebrow} title={t.title} description={t.lede} locale={locale} />
        <div className="mt-10">
          <ConnectionMap data={buildConnectionMap(locale)} locale={locale} />
        </div>
        <p className="mt-6 max-w-prose text-[13px] leading-[1.6] text-ink-500">{t.note}</p>
      </div>
    </section>
  );
}
