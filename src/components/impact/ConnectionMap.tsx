"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ConnectionMapData } from "@/lib/connectionMap";
import { LOCALE_PREFIX, type Locale } from "@/lib/locale";

/**
 * แผนที่เครือข่ายความร่วมมือ — บริการ → โครงการ → เป้าหมาย SDG
 *
 * สามคอลัมน์เป็นรายการปุ่มธรรมดาที่อยู่ใน HTML ตั้งแต่ build (อ่านได้ครบโดยไม่มี JS)
 * เส้นด้ายที่เชื่อมกันวาดทับด้วย SVG หลัง mount โดยวัดตำแหน่งปุ่มจริง เฉพาะจอ ≥ 1024px
 * จอเล็กไม่มีเส้น: เลือกบริการหรือเป้าหมายแล้วรายการโครงการกรองเหลือเฉพาะที่เชื่อมกัน
 *
 * สี: เส้นปกติเป็นเทากระดาษ · เส้นบริการ–โครงการที่เลือกเป็นชมพูแบรนด์ ·
 * เส้นโครงการ–เป้าหมายใช้ `pure` ของเป้าหมายนั้น (หน้า Impact ใช้สี SDG ได้เต็มที่ตาม BRAND.md PART H)
 * ป้ายเป้าหมายมีเลขกำกับเสมอ ไม่ใช้สีเดี่ยวสื่อความหมาย
 */

type Sel = { kind: "service" | "project" | "goal"; id: string } | null;
type Edge = { id: string; from: string; to: string; color: string };

const COPY = {
  th: {
    services: "บริการ",
    projects: "โครงการ",
    goals: "เป้าหมาย SDG",
    hint: "เลือกบริการ โครงการ หรือเป้าหมาย เพื่อดูว่าเชื่อมกับอะไรบ้าง",
    pickFirst: "เลือกบริการหรือเป้าหมายด้านบนและด้านล่าง เพื่อดูโครงการที่เชื่อมกัน",
    clear: "ล้างการเลือก",
    usedIn: (n: number) => `ใช้ใน ${n} โครงการ`,
    serves: (n: number) => `${n} โครงการตอบเป้าหมายนี้`,
    projectServices: "บริการที่ใช้",
    noService: "ยังไม่ได้ระบุบริการของโครงการนี้ในข้อมูล",
    projectGoals: "เป้าหมายที่ตอบ",
    viewProject: "ดูรายละเอียดโครงการ",
    viewService: "ดูบริการทั้งหมด",
    viewGoal: "ดูโครงการของเป้าหมายนี้",
    mapLabel: "แผนที่ความเชื่อมโยงระหว่างบริการ โครงการ และเป้าหมาย SDG",
  },
  en: {
    services: "Services",
    projects: "Projects",
    goals: "SDGs",
    hint: "Select a service, a project or a goal to see what it connects to.",
    pickFirst: "Select a service above or a goal below to see the projects connected to it.",
    clear: "Clear selection",
    usedIn: (n: number) => `Used in ${n} project${n === 1 ? "" : "s"}`,
    serves: (n: number) => `${n} project${n === 1 ? "" : "s"} serve${n === 1 ? "s" : ""} this goal`,
    projectServices: "Services used",
    noService: "No service has been recorded for this project yet.",
    projectGoals: "Goals served",
    viewProject: "View project details",
    viewService: "See all services",
    viewGoal: "See projects for this goal",
    mapLabel: "Map of connections between services, projects and SDGs",
  },
  zh: {
    services: "服务",
    projects: "项目",
    goals: "可持续发展目标",
    hint: "点选一项服务、一个项目或一个目标，查看与之相连的内容。",
    pickFirst: "请先点选上方的服务或下方的目标，查看与之相连的项目。",
    clear: "清除选择",
    usedIn: (n: number) => `用于 ${n} 个项目`,
    serves: (n: number) => `${n} 个项目对应此目标`,
    projectServices: "所用服务",
    noService: "数据中尚未记录该项目所用的服务。",
    projectGoals: "对应目标",
    viewProject: "查看项目详情",
    viewService: "查看全部服务",
    viewGoal: "查看此目标的项目",
    mapLabel: "服务、项目与可持续发展目标之间的关联图",
  },
} as const;

export default function ConnectionMap({ data, locale }: { data: ConnectionMapData; locale: Locale }) {
  const t = COPY[locale];
  const prefix = LOCALE_PREFIX[locale];
  const box = useRef<HTMLDivElement>(null);
  const [sel, setSel] = useState<Sel>(null);
  const [paths, setPaths] = useState<Record<string, string>>({});

  const allServices = useMemo(() => data.stages.flatMap((s) => s.services), [data]);

  const edges = useMemo<Edge[]>(() => {
    const out: Edge[] = [];
    for (const s of allServices)
      for (const slug of s.projects)
        out.push({ id: `s:${s.key}>p:${slug}`, from: `s:${s.key}`, to: `p:${slug}`, color: "var(--pink-500)" });
    for (const p of data.projects)
      for (const id of p.sdg) {
        const goal = data.goals.find((g) => g.id === id);
        if (goal) out.push({ id: `p:${p.slug}>g:${id}`, from: `p:${p.slug}`, to: `g:${id}`, color: goal.pure });
      }
    return out;
  }, [allServices, data]);

  // ชุดของจุดที่ "เชื่อมกับสิ่งที่เลือก" — ใช้ทั้งกับการหรี่ปุ่มและการเลือกเส้น
  const lit = useMemo(() => {
    const nodes = new Set<string>();
    if (!sel) return nodes;
    const projectsOf = (slugs: string[]) => {
      for (const slug of slugs) {
        nodes.add(`p:${slug}`);
        const p = data.projects.find((x) => x.slug === slug);
        if (sel.kind !== "goal") p?.sdg.forEach((id) => nodes.add(`g:${id}`));
      }
    };
    if (sel.kind === "service") {
      nodes.add(`s:${sel.id}`);
      projectsOf(allServices.find((s) => s.key === sel.id)?.projects ?? []);
    } else if (sel.kind === "project") {
      projectsOf([sel.id]);
      allServices.filter((s) => s.projects.includes(sel.id)).forEach((s) => nodes.add(`s:${s.key}`));
    } else {
      nodes.add(`g:${sel.id}`);
      const slugs = data.projects.filter((p) => p.sdg.some((id) => String(id) === sel.id)).map((p) => p.slug);
      projectsOf(slugs);
      allServices.filter((s) => s.projects.some((x) => slugs.includes(x))).forEach((s) => nodes.add(`s:${s.key}`));
    }
    return nodes;
  }, [sel, data, allServices]);

  const edgeLit = (e: Edge) => {
    if (!sel || !lit.has(e.from) || !lit.has(e.to)) return false;
    if (sel.kind === "service") return e.from === `s:${sel.id}` || e.from.startsWith("p:");
    if (sel.kind === "project") return e.from === `p:${sel.id}` || e.to === `p:${sel.id}`;
    return e.to === `g:${sel.id}` || e.from.startsWith("s:");
  };

  const measure = useCallback(() => {
    const el = box.current;
    if (!el || !window.matchMedia("(min-width: 1024px)").matches) {
      setPaths({});
      return;
    }
    const frame = el.getBoundingClientRect();
    const at = (id: string) => {
      const node = el.querySelector<HTMLElement>(`[data-node="${id}"]`);
      if (!node) return null;
      const r = node.getBoundingClientRect();
      return { left: r.left - frame.left, right: r.right - frame.left, y: r.top - frame.top + r.height / 2 };
    };
    const next: Record<string, string> = {};
    for (const e of edges) {
      const a = at(e.from);
      const b = at(e.to);
      if (!a || !b) continue;
      const mid = (b.left - a.right) / 2;
      next[e.id] = `M${a.right} ${a.y} C${a.right + mid} ${a.y} ${b.left - mid} ${b.y} ${b.left} ${b.y}`;
    }
    setPaths(next);
  }, [edges]);

  useEffect(() => {
    measure();
    const el = box.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    document.fonts?.ready.then(measure).catch(() => {});
    return () => ro.disconnect();
  }, [measure]);

  const toggle = (kind: NonNullable<Sel>["kind"], id: string) =>
    setSel((cur) => (cur && cur.kind === kind && cur.id === id ? null : { kind, id }));

  const nodeClass = (id: string, selected: boolean) => {
    const base =
      "flex min-h-11 items-center gap-2 rounded-lg border bg-white px-3 py-2 text-left text-[15px] leading-[1.4] text-ink-900 transition-[border-color,opacity,box-shadow] duration-150 ease-brand focus-visible:outline-none focus-visible:shadow-[0_0_0_3px_var(--pink-100)] lg:w-full";
    if (selected) return `${base} border-pink-500 shadow-[0_0_0_1px_var(--pink-500)]`;
    if (!sel) return `${base} border-ink-300 hover:border-ink-700`;
    return lit.has(id) ? `${base} border-ink-700` : `${base} border-ink-300 opacity-40 hover:opacity-100`;
  };

  const isSel = (kind: NonNullable<Sel>["kind"], id: string) => sel?.kind === kind && sel.id === id;

  // ---------- แผงสรุปของสิ่งที่เลือก ----------
  let panel: React.ReactNode = <p className="text-[15px] leading-[1.7] text-ink-700">{t.hint}</p>;
  const projectLinks = (slugs: string[]) => (
    <ul className="mt-3 flex flex-wrap gap-2">
      {slugs.map((slug) => {
        const p = data.projects.find((x) => x.slug === slug);
        return p ? (
          <li key={slug}>
            <Link
              href={`${prefix}/impact/${slug}`}
              className="inline-flex min-h-11 items-center rounded-lg border border-ink-300 bg-white px-3 py-2 text-[15px] leading-[1.4] text-ink-900 hover:border-ink-700 focus-visible:outline-none focus-visible:shadow-[0_0_0_3px_var(--pink-100)]"
            >
              {p.title}
            </Link>
          </li>
        ) : null;
      })}
    </ul>
  );
  const more = (href: string, label: string) => (
    <Link href={href} className="mt-4 inline-flex min-h-11 items-center text-[15px] font-medium text-pink-700 underline underline-offset-4">
      {label}
    </Link>
  );
  if (sel?.kind === "service") {
    const s = allServices.find((x) => x.key === sel.id);
    if (s)
      panel = (
        <>
          <h3 className="text-xl font-medium leading-[1.4] text-ink-900">{s.title}</h3>
          <p className="mt-1 text-[15px] leading-[1.6] text-ink-700">{t.usedIn(s.projects.length)}</p>
          {projectLinks(s.projects)}
          {more(`${prefix}/expertise`, t.viewService)}
        </>
      );
  } else if (sel?.kind === "project") {
    const p = data.projects.find((x) => x.slug === sel.id);
    const used = allServices.filter((s) => s.projects.includes(sel.id));
    if (p)
      panel = (
        <>
          <h3 className="text-xl font-medium leading-[1.4] text-ink-900">{p.title}</h3>
          <p className="mt-2 text-[15px] leading-[1.6] text-ink-700">
            <span className="text-ink-500">{t.projectServices}: </span>
            {used.length ? used.map((s) => s.title).join(" · ") : t.noService}
          </p>
          <p className="mt-1 text-[15px] leading-[1.6] text-ink-700">
            <span className="text-ink-500">{t.projectGoals}: </span>
            {p.sdg.map((id) => `SDG ${id} ${data.goals.find((g) => g.id === id)?.title ?? ""}`).join(" · ")}
          </p>
          {more(`${prefix}/impact/${p.slug}`, t.viewProject)}
        </>
      );
  } else if (sel?.kind === "goal") {
    const g = data.goals.find((x) => String(x.id) === sel.id);
    const slugs = data.projects.filter((p) => p.sdg.some((id) => String(id) === sel.id)).map((p) => p.slug);
    if (g)
      panel = (
        <>
          <h3 className="text-xl font-medium leading-[1.4] text-ink-900">
            SDG {g.id} {g.title}
          </h3>
          <p className="mt-1 text-[15px] leading-[1.6] text-ink-700">{t.serves(slugs.length)}</p>
          {projectLinks(slugs)}
          {more(`${prefix}/impact?sdg=${g.id}`, t.viewGoal)}
        </>
      );
  }

  const heading = "mb-3 text-[13px] font-medium uppercase tracking-[0.08em] text-ink-500";

  return (
    <div>
      <div ref={box} className="connection-map relative grid gap-y-8 lg:grid-cols-[1fr_1.25fr_1fr] lg:gap-x-28">
        <svg aria-hidden className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block">
          {edges.map((e) => {
            const d = paths[e.id];
            if (!d) return null;
            const on = edgeLit(e);
            return (
              <path
                key={`${e.id}${on ? "-on" : ""}`}
                d={d}
                pathLength={1}
                fill="none"
                strokeLinecap="round"
                className={on ? "connection-edge connection-edge-on" : "connection-edge"}
                style={{
                  stroke: on ? e.color : "var(--ink-300)",
                  strokeWidth: on ? 2 : 1,
                  opacity: on ? 1 : sel ? 0.18 : 0.6,
                }}
              />
            );
          })}
        </svg>

        <div className="relative" role="group" aria-label={t.services}>
          <p className={heading}>{t.services}</p>
          <div className="space-y-4">
            {data.stages.map((stage) => (
              <div key={stage.key}>
                <p className="mb-2 text-[13px] leading-[1.4] text-ink-500">{stage.title}</p>
                <ul className="flex flex-wrap gap-2 lg:flex-col lg:flex-nowrap">
                  {stage.services.map((s) => (
                    <li key={s.key}>
                      <button
                        type="button"
                        data-node={`s:${s.key}`}
                        aria-pressed={isSel("service", s.key)}
                        onClick={() => toggle("service", s.key)}
                        className={nodeClass(`s:${s.key}`, isSel("service", s.key))}
                      >
                        {s.title}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="relative" role="group" aria-label={t.projects}>
          <p className={heading}>{t.projects}</p>
          {!sel && <p className="text-[15px] leading-[1.7] text-ink-500 lg:hidden">{t.pickFirst}</p>}
          <ul className="flex flex-col gap-2">
            {data.projects.map((p) => {
              const id = `p:${p.slug}`;
              const shown = sel ? lit.has(id) : false;
              return (
                <li key={p.slug} className={shown ? "" : "hidden lg:block"}>
                  <button
                    type="button"
                    data-node={id}
                    aria-pressed={isSel("project", p.slug)}
                    onClick={() => toggle("project", p.slug)}
                    className={`${nodeClass(id, isSel("project", p.slug))} w-full`}
                  >
                    {p.title}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="relative" role="group" aria-label={t.goals}>
          <p className={heading}>{t.goals}</p>
          <ul className="flex flex-wrap gap-2 lg:flex-col lg:flex-nowrap">
            {data.goals.map((g) => {
              const id = `g:${g.id}`;
              const selected = isSel("goal", String(g.id));
              const colored = selected || (sel ? lit.has(id) : false);
              return (
                <li key={g.id}>
                  <button
                    type="button"
                    data-node={id}
                    aria-pressed={selected}
                    onClick={() => toggle("goal", String(g.id))}
                    className={nodeClass(id, selected)}
                    style={colored ? { backgroundColor: g.tint, color: g.deep } : undefined}
                  >
                    <span aria-hidden className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: g.pure }} />
                    <span>
                      SDG {g.id} {g.title}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div aria-live="polite" className="mt-8 rounded-lg border border-ink-300 bg-ink-0 p-6">
        {panel}
        {sel && (
          <div>
            <button
              type="button"
              onClick={() => setSel(null)}
              className="mt-2 inline-flex min-h-11 items-center text-[15px] text-ink-700 underline underline-offset-4 focus-visible:outline-none focus-visible:shadow-[0_0_0_3px_var(--pink-100)]"
            >
              {t.clear}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
