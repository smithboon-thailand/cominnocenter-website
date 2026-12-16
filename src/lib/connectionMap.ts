/**
 * ข้อมูลของ "แผนที่เครือข่ายความร่วมมือ" บนหน้า /impact — บริการ → โครงการ → เป้าหมาย SDG
 *
 * **ทุกเส้นเชื่อมอ่านจากข้อมูลที่มีอยู่แล้ว ไม่มีการผูกความสัมพันธ์ขึ้นใหม่**
 * บริการ–โครงการ มาจาก `services[].projectSlugs` · โครงการ–SDG มาจาก `projects[].sdg`
 * โครงการที่ยังไม่มีบริการผูกไว้จึงมีแต่เส้นไปหาเป้าหมาย ซึ่งเป็นสภาพจริงของข้อมูล
 * (คลังนี้ไม่มีข้อมูลว่าโครงการใดทำกับหน่วยงานพันธมิตรใด จึงไม่วาดเส้นไปหาโลโก้พันธมิตร)
 */
import { projects } from "@/data/projects";
import { services, serviceStages } from "@/data/services";
import { SDG, SDG_IDS, type SdgId } from "@/data/sdg";
import { projectTitle } from "./projectCopy";
import type { Locale } from "./locale";

export type MapService = { key: string; title: string; projects: string[] };
export type MapStage = { key: string; title: string; services: MapService[] };
export type MapProject = { slug: string; title: string; sdg: SdgId[] };
export type MapGoal = { id: SdgId; title: string; tint: string; pure: string; deep: string };
export type ConnectionMapData = { stages: MapStage[]; projects: MapProject[]; goals: MapGoal[] };

export function buildConnectionMap(locale: Locale): ConnectionMapData {
  const known = new Set(projects.map((p) => p.slug));
  const stages: MapStage[] = serviceStages.map((stage) => ({
    key: stage.key,
    title: { th: stage.titleTh, en: stage.titleEn, zh: stage.titleZh }[locale],
    services: stage.serviceKeys.flatMap((key) => {
      const s = services.find((x) => x.key === key);
      if (!s) return [];
      return [
        {
          key: s.key,
          title: { th: s.titleTh, en: s.title, zh: s.titleZh }[locale],
          projects: s.projectSlugs.filter((slug) => known.has(slug)),
        },
      ];
    }),
  }));

  // เรียงโครงการตาม SDG หลัก เลขน้อย → มาก แบบเดียวกับรายการบนหน้า เส้นจึงไขว้กันน้อย
  const ordered = [...projects].sort((a, b) => a.sdg[0] - b.sdg[0]);
  const used = new Set<SdgId>(ordered.flatMap((p) => p.sdg));

  return {
    stages,
    projects: ordered.map((p) => ({ slug: p.slug, title: projectTitle(p, locale), sdg: [...p.sdg] })),
    goals: SDG_IDS.filter((id) => used.has(id)).map((id) => ({
      id,
      title: SDG[id][locale],
      tint: SDG[id].tint,
      pure: SDG[id].pure,
      deep: SDG[id].deep,
    })),
  };
}
