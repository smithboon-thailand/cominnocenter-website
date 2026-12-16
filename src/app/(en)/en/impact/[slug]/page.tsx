import ProjectCover from "@/components/ui/ProjectCover";
import StoryThread from "@/components/effects/StoryThread";
import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProjectGallery from "@/components/ProjectGallery";
import ProjectVideos from "@/components/impact/ProjectVideos";
import SdgBadge from "@/components/ui/SdgBadge";
import SectionHeader from "@/components/ui/SectionHeader";
import Button from "@/components/ui/Button";
import Stat from "@/components/ui/Stat";
import { getProjectBySlug, projects } from "@/data/projects";
import { getLocalizedProjectCopy } from "@/data/projectCopyEn";
import { servicesForProject } from "@/data/services";
import { SDG } from "@/data/sdg";
import ContextCTA from "@/components/ui/ContextCTA";
import ProjectFooterNav from "@/components/impact/ProjectFooterNav";
import ProjectTestimonial from "@/components/impact/ProjectTestimonial";
import JsonLd from "@/components/seo/JsonLd";
import { breadcrumbSchema } from "@/lib/schema";

type Props = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return { title: "Project not found" };
  const copy = getLocalizedProjectCopy(project);
  return {
    title: project.titleEn,
    description: copy.outcome,
    alternates: {
      canonical: `/en/impact/${slug}`,
      languages: {
        th: `/impact/${slug}`,
        en: `/en/impact/${slug}`,
        "zh-Hans": `/zh/impact/${slug}`,
        "x-default": `/impact/${slug}`,
      },
    },
    openGraph: { title: project.titleEn, description: copy.outcome, images: [project.image] },
  };
}

/**
 * Impact detail — BRAND.md PART H: one page, one color
 * 6px pure hero bar + tint impact section · everything else pure Ink
 */
export default async function EnglishCaseStudyPage({ params }: Props) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();

  const copy = getLocalizedProjectCopy(project);
  const primary = project.sdg[0];
  const goal = SDG[primary];
  const results = copy.results ?? [];
  const usedServices = servicesForProject(slug);
  const gallery = (
    project.gallery?.length > 0
      ? project.gallery
      : [{ src: project.image, alt: project.alt }]
  ).map((img, i) => ({ src: img.src, alt: `${project.titleEn} — project photo ${i + 1}` }));

  return (
    <div className="min-h-screen">
      <Header active="impact" locale="en" />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/en" },
          { name: "Impact", path: "/en/impact" },
          { name: project.titleEn, path: `/en/impact/${slug}` },
        ])}
      />
      <main>

      <div aria-hidden className="h-1.5 w-full" style={{ backgroundColor: goal.pure }} />

      <section className="mx-auto max-w-7xl px-6 pb-10 pt-16 md:pt-24">
        <nav className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[15px]" aria-label="breadcrumb">
          <Link
            href="/en"
            className="inline-flex min-h-11 items-center font-medium md:min-h-0 text-pink-500 hover:text-pink-700"
          >
            ← Back to home
          </Link>
          <span className="text-ink-300" aria-hidden>
            |
          </span>
          <Link
            href="/en/impact"
            className="inline-flex min-h-11 items-center font-medium md:min-h-0 text-ink-700 hover:text-pink-500"
          >
            Back to impact
          </Link>
        </nav>
        <div className="mt-6 max-w-3xl">
          <div className="mb-4 flex flex-wrap gap-1.5">
            <SdgBadge id={primary} locale="en" />
            {project.sdg.slice(1).map((id) => (
              <SdgBadge key={id} id={id} variant="compact" locale="en" />
            ))}
          </div>
          <h1 className="text-h1-m md:text-h1 text-ink-900">{project.titleEn}</h1>
          {project.title !== project.titleEn && (
            <p className="mt-2 text-[15px] leading-[1.6] text-ink-500">{project.title}</p>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-12">
        <div className="vt-media relative aspect-[21/9] overflow-hidden rounded-lg border border-ink-300 md:aspect-[2.4/1]">
          <ProjectCover
            src={project.image}
            alt={`${project.titleEn} — project cover photo`}
            sizes="(max-width: 1280px) calc(100vw - 48px), 1232px"
            priority
            variant="hero"
            className="scroll-settle"
          />
        </div>
      </section>

      {/* ช่วงเล่าเรื่อง: เส้นด้ายสีของ SDG หลักวาดตามการเลื่อน (CSS ล้วน · เฉพาะเบราว์เซอร์ที่รองรับ) */}
      <div className="story-thread-scope">
      <StoryThread color={goal.pure} />
      <section className="scroll-assemble mx-auto max-w-3xl space-y-12 px-6 pb-16">
        <SectionHeader locale="en" title="Challenge" icon="challenge" description={copy.challenge} />
        <div className="space-y-5">
          <SectionHeader locale="en" title="Our approach" icon="approach" description={copy.approach} />
          {usedServices.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-2 gap-y-2 text-[15px] leading-[1.6]">
              <span className="text-ink-500">Services used on this project:</span>
              {usedServices.map(({ service, stage }) => (
                <Link
                  key={service.key}
                  href={`/en/expertise#stage-${stage.key}`}
                  className="inline-flex min-h-11 items-center rounded-full border border-ink-300 px-4 py-1 text-[14px] md:min-h-0 md:px-3 md:text-[13px] font-medium text-ink-700 transition-colors duration-150 ease-brand hover:border-pink-500 hover:text-pink-700 focus-visible:outline-none focus-visible:shadow-[0_0_0_3px_var(--pink-100)]"
                >
                  {service.title}
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <section style={{ backgroundColor: goal.tint }}>
        <div className="mx-auto max-w-3xl px-6 py-16">
          <SectionHeader locale="en" title="Impact" icon="outcome" description={copy.impact} />
          {results.length > 0 && (
            <div
              className={`mt-8 grid grid-cols-2 gap-x-6 gap-y-8 ${
                results.length > 2 ? "md:grid-cols-4" : "md:grid-cols-2"
              }`}
            >
              {results.map((r, i) => (
                <Stat key={r.label} value={r.value} unit={r.unit} label={r.label} delay={i * 120} />
              ))}
            </div>
          )}
          <div className="mt-8 rounded-lg border border-ink-300 bg-white p-6">
            <p className="text-[17px] font-medium leading-[1.7] text-ink-900">{copy.outcome}</p>
          </div>
          {project.sourceUrl && (
            <p className="mt-6 text-[15px] leading-[1.6]">
              {project.sourceUrl.startsWith("/") ? (
                <Link
                  href={`/en${project.sourceUrl}`}
                  className="font-medium text-pink-500 hover:text-pink-700"
                >
                  Read the news post for this project →
                </Link>
              ) : (
                <a
                  href={project.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-pink-500 hover:text-pink-700"
                >
                  View project website ↗
                </a>
              )}
            </p>
          )}
        </div>
      </section>
      </div>

      {/* Partner voice — the whole block is dropped when there is nothing to quote */}
      {copy.testimonial && (
        <section className="mx-auto max-w-3xl px-6 py-16">
          <ProjectTestimonial testimonial={copy.testimonial} accent={goal.deep} locale="en" />
        </section>
      )}

      {project.videos && project.videos.length > 0 && (
        <section className="mx-auto max-w-5xl px-6 py-16">
          <div className="mb-6">
            <SectionHeader locale="en" title="Project videos" icon="story" description="Select a video to play it" />
          </div>
          <ProjectVideos videos={project.videos} locale="en" />
        </section>
      )}

      {gallery.length > 0 && (
        <section className="mx-auto max-w-7xl px-6 py-16">
          <div className="mb-6">
            <SectionHeader
              locale="en"
              icon="gallery"
              title="Project photos"
              description="Click an image to view full size"
            />
          </div>
          <ProjectGallery images={gallery} locale="en" />
        </section>
      )}

      <section className="mx-auto max-w-7xl px-6 pb-16">
        <Button variant="secondary" href={`/en/impact?sdg=${primary}`}>
          View all SDG {primary} projects
        </Button>
      </section>

      <ProjectFooterNav slug={slug} locale="en" />

      {/* Context CTA — ref records which case study the enquiry came from (Phase 6.3) */}
      <section className="mx-auto max-w-7xl px-6 pb-24">
        <ContextCTA
          heading="Facing a similar challenge?"
          sub="Tell us about your organization and design measurable communication together."
          href={`/en/collaborate?ref=impact-${slug}`}
          cta="Collaborate with us"
          accent={goal.deep}
        />
      </section>

      </main>
      <Footer locale="en" />
    </div>
  );
}
