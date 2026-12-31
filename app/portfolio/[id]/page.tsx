// app/portfolio/[id]/page.tsx
//
// One project's page, from lib/portfolio.ts. Sections with no content are skipped.
// Idea Forge has its own page (app/portfolio/idea-forge).

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import TellMeterResults from "@/components/TellMeterResults";
import ZoomImage from "@/components/ZoomImage";
import { Band, SmartLink, Tags } from "@/components/ui-blocks";
import { getProjectLog } from "@/lib/activity";
import { portfolioSections, projectHref } from "@/lib/portfolio";

type Props = { params: Promise<{ id: string }> };

const pages = portfolioSections.filter((p) => p.id !== "idea-forge");

// The rest start closed on phones, so a page reads in about three screens.
const OPEN_ON_PHONES = new Set(["about", "results", "visuals", "lessons"]);

export const dynamicParams = false;
export const generateStaticParams = () => pages.map(({ id }) => ({ id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const p = pages.find((x) => x.id === id);
  if (!p) return {};
  return {
    title: p.title,
    description: p.tagline,
    alternates: { canonical: projectHref(p) },
    openGraph: { title: p.title, description: p.tagline, url: projectHref(p), ...(p.cover && { images: [p.cover.src] }) },
  };
}

function List({ items }: { items: React.ReactNode[] }) {
  return (
    <ul>
      {items.map((x, i) => (
        <li key={i} className="border-t py-3.5">{x}</li>
      ))}
    </ul>
  );
}

export default async function ProjectPage({ params }: Props) {
  const { id } = await params;
  const p = pages.find((x) => x.id === id);
  if (!p) notFound();

  const log = getProjectLog(p.id);
  const nextTitle = p.nextStepsTitle ?? "Next steps";

  const sections = (
    [
      { id: "about", title: "About", body: <p className="text-xl leading-normal">{p.summary}</p> },
      p.learningFocus && { id: "learn", title: "Learning objectives", body: <List items={p.learningFocus} /> },
      {
        id: "built",
        title: "What I built",
        tone: "white",
        body: (
          <div className="grid gap-[30px]">
            {p.details.map((group, i) => (
              <div key={group.heading ?? i}>
                {group.heading && <h3 className="h3 mb-2">{group.heading}</h3>}
                <List items={group.items} />
              </div>
            ))}
          </div>
        ),
      },
      p.id === "tell-meter" && { id: "results", title: "Results", tone: "navy", body: <TellMeterResults /> },
      p.images?.length && {
        id: "visuals",
        title: "Visuals",
        tone: "navy",
        body: (
          <div className={`grid items-start gap-x-6 gap-y-8 ${p.images.length > 1 ? "sm:grid-cols-2" : ""}`}>
            {p.images.map((img) => (
              <ZoomImage key={img.src} {...img} sizes={p.images!.length > 1 ? "(min-width: 960px) 380px, 100vw" : "(min-width: 960px) 760px, 100vw"} />
            ))}
          </div>
        ),
      },
      p.decisions && {
        id: "decisions",
        title: "Decisions and trade-offs",
        body: <List items={p.decisions.map((d) => <><strong>{d.choice}</strong> {d.why}</>)} />,
      },
      p.strategyNotes && { id: "strategy", title: "Strategy and positioning", body: <List items={p.strategyNotes} /> },
      p.results && { id: "results", title: "Results", tone: "white", body: <p className="text-xl leading-normal">{p.results}</p> },
      p.lessons && {
        id: "lessons",
        title: "What it taught me",
        tone: "teal",
        body: (
          <>
            <p className="text-[21px] leading-[1.45]">{p.lessons}</p>
            <p className="mt-[18px]"><Link href="/lessons" className="font-bold underline underline-offset-2">See all lessons</Link></p>
          </>
        ),
      },
      log.length > 0 && {
        id: "log",
        title: "From the build log",
        tone: "white",
        body: (
          <ul>
            {log.map((e) => (
              <li key={e.title} className="border-t py-3.5">
                <h3 className="font-heading text-xl font-semibold leading-tight">{e.title}</h3>
                <p className="mt-1">{e.text}</p>
                <p className="mt-1 text-[15px] text-slate">{e.week}</p>
              </li>
            ))}
          </ul>
        ),
      },
      p.nextSteps && {
        id: "next",
        title: nextTitle,
        body: (
          <>
            <ol className="grid list-decimal gap-3.5 pl-[1.3em]">
              {p.nextSteps.map((x) => <li key={x} className="pl-1.5">{x}</li>)}
            </ol>
            {p.credit && <p className="mt-6 text-[15px] text-slate">{p.credit}</p>}
          </>
        ),
      },
    ] as const
  ).filter((s) => !!s) as { id: string; title: string; tone?: "white" | "navy" | "teal"; body: React.ReactNode }[];

  const buttons = [
    p.liveUrl && { href: p.liveUrl, label: p.id === "531-workshop" ? "Visit the site" : `Try ${p.name}` },
    p.detailUrl && { href: p.detailUrl, label: p.detailLabel ?? "Read more" },
    p.relatedPost,
    p.codeUrl && { href: p.codeUrl, label: "See the code" },
  ].filter((b) => !!b);

  return (
    <>
      <div className="bg-navy text-cream">
        <div className="wrap flex flex-wrap items-end gap-x-14 gap-y-8 pt-[clamp(24px,4vw,48px)]">
          <div className={`min-w-0 max-sm:basis-full ${p.cover ? "flex-[1_1_400px] pb-[clamp(16px,3vw,44px)]" : "max-w-[46rem] pb-[clamp(36px,5vw,60px)]"}`}>
            <p className="text-[15px] text-mist"><Link href="/portfolio" className="hover:text-white hover:underline">Projects</Link> / {p.name}</p>
            <p className="mt-4 font-bold text-flame-pale">{p.status}</p>
            <h1 className="mt-1.5 text-balance font-heading text-[clamp(42px,5.4vw,72px)] font-bold leading-none">{p.name}</h1>
            <p className="mb-[22px] mt-[18px] text-[19px] text-mist">{p.tagline}</p>
            <Tags items={p.techStack} dark />
            {buttons.length > 0 && (
              <div className="mt-[26px] flex flex-wrap gap-3.5">
                {buttons.map((b, i) => (
                  <SmartLink key={b.href} href={b.href} className={`btn ${i ? "btn-ghost" : "btn-flame"}`}>{b.label}</SmartLink>
                ))}
              </div>
            )}
          </div>
          {p.cover && (
            <div
              className={`relative min-w-0 flex-[1.3_1_420px] overflow-hidden rounded-t-lg max-sm:basis-full ${p.cover.fit === "contain" ? "aspect-[5/2]" : "h-[clamp(230px,34vw,400px)]"}`}
              style={{ background: p.cover.background }}
            >
              <Image
                src={p.cover.src}
                alt={p.cover.alt}
                fill
                priority
                sizes="(min-width: 960px) 620px, 100vw"
                className={p.cover.fit === "contain" ? "object-contain" : "object-cover object-left-top"}
              />
            </div>
          )}
        </div>
        <nav aria-label="On this page" className="bg-navy-deep">
          <ul className="wrap flex flex-wrap gap-x-7 text-base font-semibold">
            {sections.map((s) => (
              <li key={s.id}><a href={`#${s.id}`} className="inline-block py-3 hover:text-flame-pale hover:underline">{s.title}</a></li>
            ))}
          </ul>
        </nav>
      </div>
      {sections.map((s) => (
        <Band key={s.id} id={s.id} title={s.title} tone={s.tone} fold={!OPEN_ON_PHONES.has(s.id)}>{s.body}</Band>
      ))}
    </>
  );
}
