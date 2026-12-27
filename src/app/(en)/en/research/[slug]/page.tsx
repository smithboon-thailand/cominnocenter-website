import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Button from "@/components/ui/Button";
import JsonLd from "@/components/seo/JsonLd";
import PaperSdg from "@/components/research/PaperSdg";
import PaperSummaryBody, { plainText } from "@/components/research/PaperSummaryBody";
import CitationTool from "@/components/research/CitationTool";
import PaperVideo from "@/components/research/PaperVideo";
import ResponsiveArtwork from "@/components/ui/ResponsiveArtwork";
import SectionIcon from "@/components/ui/SectionIcon";
import { breadcrumbSchema, scholarlyArticleSchema, videoObjectSchema } from "@/lib/schema";
import { paperVideoBySlug, isoDuration } from "@/data/paperVideos";
import { truncate } from "@/lib/text";
import {
  paperSummaries,
  paperSummaryBySlug,
  publicationForSummary,
  CC_LICENSES,
} from "@/data/paperSummaries";
import { personName } from "@/lib/people";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return paperSummaries.map((s) => ({ slug: s.slug }));
}

const authorName = (slug: string) => personName(slug, "en");

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const summary = paperSummaryBySlug(slug);
  if (!summary) return { title: "Summary not found" };
  return {
    title: plainText(summary.en.headline),
    description: truncate(plainText(summary.en.question), 160, "en"),
    alternates: {
      canonical: `/en/research/${slug}`,
      languages: {
        th: `/research/${slug}`,
        en: `/en/research/${slug}`,
        // Chinese exists only for translated summaries — declare hreflang only where the page is real
        ...(summary.zh ? { "zh-Hans": `/zh/research/${slug}` } : {}),
        "x-default": `/research/${slug}`,
      },
    },
    openGraph: {
      title: plainText(summary.en.headline),
      description: truncate(plainText(summary.en.question), 200, "en"),
      // A child page's openGraph replaces the layout's wholesale — images must be repeated
      // Use this paper's own artwork: og-default would give all 15 pages the same share card
      images: [`/images/research/summaries/${slug}.webp`],
    },
  };
}

/** Kicker above the title — the reader should learn what kind of work this is first */
const KICKER_EN = {
  empirical: "Research summary",
  protocol: "Study protocol summary",
  argument: "Conceptual article summary",
} as const;

export default async function PaperSummaryPageEn({ params }: Props) {
  const { slug } = await params;
  const summary = paperSummaryBySlug(slug);
  if (!summary) notFound();
  const paper = publicationForSummary(summary);
  // English-narrated video summary — only for papers whose clip is already on YouTube
  const video = paperVideoBySlug(slug)?.en;
  const videoId = video?.youtubeId;

  // No licence means the journal reserves copyright, not that it is unchecked —
  // so the page must not claim a Creative Commons licence it does not have
  const license = summary.license ? CC_LICENSES[summary.license] : null;
  // Many Thai journals register no DOI; link to the journal's article page instead
  const sourceHref = summary.doi ? `https://doi.org/${summary.doi}` : summary.indexUrl;
  // Points at the publisher's own repository, not a copy we serve, so readers
  // always get the current version even after an erratum
  const pdfUrl = summary.pdfUrl;

  return (
    <div className="min-h-screen">
      <Header
        locale="en"
        active="research"
        switchHrefs={{
          th: `/research/${slug}`,
          ...(summary.zh ? { zh: `/zh/research/${slug}` } : {}),
        }}
      />
      <JsonLd
        data={[
          scholarlyArticleSchema({
            title: paper.title,
            venue: paper.venue,
            year: paper.year,
            doi: summary.doi,
            indexUrl: summary.indexUrl,
            inLanguage: summary.articleLanguage,
            authors: paper.authors,
            authorName,
            path: `/en/research/${slug}`,
            licenseHref: license?.href,
            pdfUrl,
          }),
          breadcrumbSchema([
            { name: "Home", path: "/en" },
            { name: "Research", path: "/en/research" },
            { name: plainText(summary.en.headline), path: `/en/research/${slug}` },
          ]),
          // Declare a VideoObject only where the page really shows one (structured-data rule: nothing hidden)
          ...(video && videoId
            ? [
                videoObjectSchema({
                  name: plainText(summary.en.headline),
                  description: truncate(plainText(summary.en.question), 200, "en"),
                  path: `/en/research/${slug}`,
                  thumbnailPath: `/images/research/summaries/${slug}.webp`,
                  uploadDate: video.uploadDate,
                  duration: isoDuration(video.seconds),
                  youtubeId: videoId,
                  inLanguage: "en",
                }),
              ]
            : []),
        ]}
      />
      <main>
        <section className="mx-auto max-w-3xl px-6 pb-10 pt-16 md:pt-24">
          <nav className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm" aria-label="breadcrumb">
            <Link href="/en" className="font-medium text-pink-500 hover:text-pink-700">
              Home
            </Link>
            <span className="text-ink-300">/</span>
            <Link href="/en/research" className="font-medium text-pink-500 hover:text-pink-700">
              Research
            </Link>
          </nav>

          {/* Name it for what it is — a plan is not a result, and the reader needs that first */}
          <p className="mt-8 text-[13px] font-medium leading-[1.4] tracking-[0.12em] text-pink-500">
            {KICKER_EN[summary.kind ?? "empirical"]}
          </p>
          <h1 className="mt-2 text-h1-m md:text-h1 text-ink-900">{plainText(summary.en.headline)}</h1>

          {/* The artwork is a metaphor for the *shape of the finding*, never a depiction of
              the subject matter — see the illustrationAltTh note in paperSummaries.ts
              Where a video summary exists, the same artwork becomes its poster (no stacked images) */}
          {video && videoId ? (
            <PaperVideo
              youtubeId={videoId}
              locale="en"
              posterBase={`/images/research/summaries/${slug}`}
              posterAlt={summary.illustrationAltEn}
              title={plainText(summary.en.headline)}
              seconds={video.seconds}
            />
          ) : (
            <ResponsiveArtwork
              base={`/images/research/summaries/${slug}`}
              alt={summary.illustrationAltEn}
              // The content column is max-w-3xl (768) minus px-6 on both sides = 720px
              sizes="(min-width: 768px) 720px, 100vw"
              aspect="aspect-[16/9]"
              height={900}
              className="mt-8"
              priority
            />
          )}

          {/* Keep the source article visibly separate from our summary of it */}
          <div className="mt-8 rounded-lg border border-ink-300 bg-ink-0 p-6">
            <p className="text-[13px] leading-[1.4] text-ink-500">Summarising the article</p>
            <p className="mt-2 text-[17px] font-medium leading-[1.6] text-ink-900">{paper.title}</p>
            <p className="mt-2 text-[15px] leading-[1.6] text-ink-700">
              {paper.authors.map(authorName).join(", ")} · {paper.venue} · {paper.year}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[15px]">
              <a
                href={sourceHref}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-pink-500 hover:text-pink-700 hover:underline"
              >
                {summary.doi
                  ? "Open the original article (DOI)"
                  : "Open the original article at the journal"}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              {summary.pdfUrl ? (
                <a
                  href={summary.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-pink-500 hover:text-pink-700 hover:underline"
                >
                  Open the PDF at the journal
                  {/* Tell screen-reader users the link opens a new tab, per WCAG practice */}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ) : null}
            </div>
          </div>

          <PaperSdg slug={summary.slug} locale="en" />


          <PaperSummaryBody copy={summary.en} locale="en" kind={summary.kind} />

          {/* มีเฉพาะงานที่ยืนยันผ่าน DOI — ไม่มีข้อมูลทะเบียนก็ไม่สร้างการอ้างอิงให้เดา */}
          {paper.citation ? (
            <CitationTool publication={paper} citation={paper.citation} locale="en" />
          ) : null}

          {/* CC requires naming the licence and giving credit — not just "free to read".
              Where the journal reserves copyright, say so rather than implying CC. */}
          <div className="mt-12 border-t border-ink-100 pt-6 text-[13px] leading-[1.6] text-ink-500">
            <p>
              {license ? (
                <>
                  The original article is published under the{" "}
                  <a
                    href={license.href}
                    target="_blank"
                    rel="license noopener noreferrer"
                    className="text-pink-500 hover:text-pink-700 hover:underline"
                  >
                    {license.label}
                  </a>{" "}
                  licence; copyright remains with the authors and the publishing journal.{" "}
                </>
              ) : (
                <>Copyright in the original article rests with the authors and the publishing journal. </>
              )}
              The centre does not host a copy of the file; every link goes to the journal&rsquo;s own
              repository, so readers always get the current version even if an erratum is issued later.
            </p>
            <p className="mt-2">
              The summary on this page is written by the centre and is not text from the original
              article. For academic citation, cite the original article through its DOI.
            </p>
          </div>
        </section>

        <section className="bg-ink-900">
          <div className="mx-auto max-w-7xl px-6 py-16 md:py-24 text-center">
            <SectionIcon role="invite" onDark className="mx-auto mb-4 h-9 w-9" />
            <h2 className="text-h2-m md:text-h2 text-white">Research with us</h2>
            <p className="mx-auto mt-3 max-w-prose text-[17px] leading-[1.7] text-ink-300">
              We welcome collaboration on research, programme evaluation, and joint publication.
            </p>
            <div className="mt-8 flex justify-center gap-4">
              <Button href="/en/collaborate">Collaborate with us</Button>
            </div>
          </div>
        </section>
      </main>
      <Footer locale="en" />
    </div>
  );
}
