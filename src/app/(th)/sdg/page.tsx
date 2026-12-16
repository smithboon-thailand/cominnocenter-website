import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Stat from "@/components/ui/Stat";
import SdgPosterGrid from "@/components/ui/SdgPosterGrid";
import SdgWheel from "@/components/sdg/SdgWheel";
import Button from "@/components/ui/Button";
import SectionIcon from "@/components/ui/SectionIcon";
import { projects } from "@/data/projects";
import { partners } from "@/data/partners";
import { SDG_IDS } from "@/data/sdg";

const coveredGoals = SDG_IDS.filter((id) => projects.some((p) => p.sdg.includes(id))).length;

export const metadata = {
  alternates: {
    canonical: "/sdg",
    languages: { th: "/sdg", en: "/en/sdg", "zh-Hans": "/zh/sdg", "x-default": "/sdg" },
  },
  title: "เป้าหมายการพัฒนาที่ยั่งยืน (SDG)",
  // เขียนให้ตรงกับสิ่งที่ฝ่าย ESG/CSR ค้นหาจริง — การสื่อสาร SDG องค์กร และรายงานความยั่งยืน
  description: `รับออกแบบการสื่อสาร SDG องค์กร และงานวิจัยประเมินผลที่อ้างอิงในรายงานความยั่งยืนได้ — งานของศูนย์ฯ ครอบคลุมแล้ว ${coveredGoals} จาก 17 เป้าหมาย`,
  openGraph: {
    title: "เป้าหมายการพัฒนาที่ยั่งยืน (SDG) | ComInnoCenter",
    description: `นวัตกรรมการสื่อสารของเราครอบคลุม ${coveredGoals} จาก 17 เป้าหมาย SDG`,
    // openGraph ของหน้าลูกทับของ layout ทั้งก้อน ไม่ได้ merge ทีละ field
    // ถ้าไม่ใส่ images ตรงนี้ หน้านี้จะไม่มีภาพตอนแชร์เลย
    images: ["/images/og/og-default.jpg"],
  },
};

export default function SdgPage() {
  return (
    <div className="min-h-screen">
      <Header active="sdg" />
      <main>

      <section className="mx-auto max-w-7xl px-6 pb-12 pt-20 md:pt-24">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[1fr_minmax(0,440px)]">
          <div>
            <p className="mb-2 text-[13px] font-medium leading-[1.4] tracking-[0.12em] text-pink-500">
              เป้าหมายการพัฒนาที่ยั่งยืน
            </p>
            <h1 className="text-h1-m md:text-h1 text-ink-900">ทุกโครงการของเราตอบเป้าหมายโลก</h1>
            <p className="mt-4 max-w-prose text-[17px] leading-[1.7] text-ink-700">
              เราเชื่อว่าการสื่อสารที่ดีเปลี่ยนคุณภาพชีวิตได้จริง ทุกโครงการจึงถูกออกแบบให้ตอบเป้าหมายการพัฒนาที่ยั่งยืนอย่างน้อยหนึ่งข้อ และวัดผลลัพธ์ได้เสมอ ชี้ที่ซี่วงล้อเพื่อดูภาพรวมของแต่ละเป้าหมาย หรือคลิกเพื่อกางรายชื่อโครงการในเป้าหมายนั้นด้านล่าง
            </p>
            <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-3 sm:gap-6">
              <Stat value={projects.length} unit="โครงการ" label="ผลงานที่ส่งมอบแล้ว" />
              <Stat value={`${coveredGoals}/17`} unit="เป้าหมาย" label="SDG ที่งานของเราครอบคลุม" />
              <Stat value={partners.length} unit="องค์กร" label="พันธมิตรที่ร่วมงานกับเรา" />
            </div>
          </div>
          <SdgWheel />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-16">
        <SdgPosterGrid />
      </section>

      <section className="bg-ink-900">
        <div className="mx-auto max-w-7xl px-6 py-16 md:py-24 text-center">
          <SectionIcon role="invite" onDark className="mx-auto mb-4 h-9 w-9" />
          <h2 className="text-h2-m md:text-h2 text-white">
            เป้าหมายไหนที่องค์กรของคุณกำลังขับเคลื่อน
          </h2>
          <p className="mx-auto mt-3 max-w-prose text-[17px] leading-[1.7] text-ink-300">
            ไม่ว่าจะเป็นเป้าหมายที่เรามีผลงานแล้ว หรือเป้าหมายที่ยังว่างอยู่
            เราพร้อมออกแบบการสื่อสารที่วัดผลได้ไปด้วยกัน
          </p>
          <div className="mt-8 flex justify-center">
            <Button href="/collaborate">ร่วมงานกับเรา</Button>
          </div>
        </div>
      </section>

      </main>
      <Footer />
    </div>
  );
}
