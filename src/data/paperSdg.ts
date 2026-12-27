import type { SdgId } from "@/data/sdg";
import { paperSummaries } from "@/data/paperSummaries";

/**
 * เป้าหมายการพัฒนาที่ยั่งยืน (SDG) ของงานวิจัย "กลุ่มแกน" 29 ชิ้น — งานที่ศึกษาหรือลงมือกับ
 * ประเด็นของเป้าหมายนั้นโดยตรง (ผู้ใช้สั่งให้นำขึ้นเว็บ 27 ธ.ค. 2569 หลังวิเคราะห์เพื่อเสนอ C2F)
 *
 * กติกา:
 *  1. จัดตาม**ประเด็นที่งานศึกษา** เทียบกับเป้าหมายย่อย (target) ของสหประชาชาติ ไม่จัดตามรูปแบบกิจกรรม
 *     — งานสื่อสารทุกชิ้นจึงไม่ได้เข้า SDG โดยอัตโนมัติ
 *  2. `sdg` ตัวแรก = เป้าหมายหลัก · `targets` เรียงตามลำดับเดียวกัน
 *  3. **เป็นการจัดของศูนย์ฯ ไม่ใช่ของผู้เขียนบทความ** หน้าเว็บต้องบอกผู้อ่านเช่นนั้นเสมอ
 *  4. งานกลุ่มสนับสนุน 18 ชิ้นและงานที่ไม่จัดเข้า SDG 17 ชิ้น **จงใจไม่อยู่ในไฟล์นี้**
 *     (เช่น ชุดสื่อรัสเซีย งานการตลาด งานเชิงทฤษฎี) อย่าเติมเพื่อให้ตัวเลขดูมาก
 *  5. บทสรุปใหม่ไม่ได้ SDG เองโดยอัตโนมัติ ต้องตัดสินทีละชิ้นแล้วมาเพิ่มที่นี่
 */
export type PaperSdg = { sdg: SdgId[]; targets: string[] };

export const paperSdg: Record<string, PaperSdg> = {
  "engage-a3-model": { sdg: [3, 10], targets: ["3.3", "10.2"] },
  "hiv-risk-communication-samut-sakhon": { sdg: [3, 10], targets: ["3.3", "10.2"] },
  "hiv-knowledge-public-health-officers": { sdg: [3], targets: ["3.3", "3.c"] },
  "dengue-media-exposure-longitudinal": { sdg: [3], targets: ["3.3"] },
  "dating-apps-disclosure-msm": { sdg: [3], targets: ["3.3"] },
  "dating-apps-substance-persuasion": { sdg: [3], targets: ["3.5"] },
  "infectious-disease-stigma-scales": { sdg: [3, 10], targets: ["3.3", "3.d", "10.3"] },
  "retirees-sodium-campaign": { sdg: [3], targets: ["3.4"] },
  "health-content-working-women": { sdg: [3, 8], targets: ["3.4", "8.8"] },
  "vr360-neck-shoulder-pain": { sdg: [3, 8], targets: ["3.4", "8.8"] },
  "health-officers-knowledge-sharing": { sdg: [3], targets: ["3.c"] },
  "precede-proceed-myanmar-pt": { sdg: [3, 17], targets: ["3.c", "17.9"] },
  "health-students-ethical-dilemmas": { sdg: [3, 4], targets: ["3.c", "4.7"] },
  "covid-official-communication-credibility": { sdg: [3, 16], targets: ["3.d", "16.6"] },
  "forum-theatre-antibiotics-myanmar": { sdg: [3, 4], targets: ["3.d", "4.7"] },
  "fever-diagnostics-antibiotics-trial": { sdg: [3], targets: ["3.d", "3.8"] },
  "migrant-worker-exercise-codesign": { sdg: [8, 3, 10], targets: ["8.8", "3.4", "10.2"] },
  "gamified-wmsds-prevention": { sdg: [8, 3, 10], targets: ["8.8", "3.4", "10.2"] },
  "indigenous-education-sdgs-philippines": { sdg: [4, 10], targets: ["4.5", "4.7", "10.2"] },
  "adult-media-literacy-pakistan": { sdg: [4, 16], targets: ["4.6", "16.10"] },
  "first-year-online-learning-technostress": { sdg: [4, 3], targets: ["4.3", "3.4"] },
  "online-class-cognitive-load-interactive-media": { sdg: [4], targets: ["4.3"] },
  "sexual-harassment-entertainment-tv": { sdg: [5, 16], targets: ["5.2"] },
  "women-entrepreneurs-qatar-social-media": { sdg: [5, 8], targets: ["5.b", "8.3"] },
  "sdg-reporting-five-countries": { sdg: [12, 17], targets: ["12.6"] },
  "thai-universities-environmental-communication": { sdg: [13, 4, 17], targets: ["13.3", "4.7", "17.17"] },
  "nodam-maewong-framing": { sdg: [15, 16], targets: ["15.1", "16.7"] },
  "elephant-tales-sensory-exhibition": { sdg: [15, 4], targets: ["15.5", "15.7", "4.7"] },
  "southern-border-narrative": { sdg: [16], targets: ["16.1", "16.7"] },
};

// slug เป็น string ที่ TypeScript ตรวจให้ไม่ได้ พิมพ์ผิดแล้ว badge จะหายเงียบๆ — ให้ build พังแทน
const known = new Set(paperSummaries.map((s) => s.slug));
for (const [slug, v] of Object.entries(paperSdg)) {
  if (!known.has(slug)) {
    throw new Error(`paperSdg: ไม่มีบทสรุป slug "${slug}" ใน paperSummaries.ts`);
  }
  if (v.sdg.length === 0 || v.sdg.length > 3 || v.targets.length === 0) {
    throw new Error(`paperSdg: "${slug}" ต้องมี SDG 1–3 ข้อและเป้าหมายย่อยอย่างน้อยหนึ่งข้อ`);
  }
}
