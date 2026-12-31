// app/portfolio/page.tsx
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PortfolioVisual } from "@/components/idea-forge/PortfolioVisual";
import { CollapsibleDetails, CollapsibleSection } from "@/components/Collapse";
import { PageTop, Tags } from "@/components/ui-blocks";
import { getIdeaForgeSnapshot } from "@/lib/ideaForge";
import { portfolioSections, projectHref, type PortfolioSection } from "@/lib/portfolio";

export const metadata: Metadata = {
  title: "Projects",
  description: "Every Three Eagles Forge project: what it does, how it’s built, what I wanted to learn, and what comes next.",
  alternates: { canonical: "/portfolio" },
};

function Cover({ project: p, height, sizes, priority }: { project: PortfolioSection; height: string; sizes: string; priority?: boolean }) {
  if (!p.cover) return null;
  return (
    <div className={`relative overflow-hidden ${height}`} style={{ background: p.cover.background }}>
      <Image
        src={p.cover.src}
        alt={p.cover.alt}
        fill
        sizes={sizes}
        priority={priority}
        className={p.cover.fit === "contain" ? "object-contain" : "object-cover object-left-top"}
      />
    </div>
  );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="font-bold text-teal-dark">{label}</dt>
      <dd className="mt-0.5">{children}</dd>
    </div>
  );
}

function MainCard({ project: p, priority }: { project: PortfolioSection; priority: boolean }) {
  return (
    <article id={p.id} className="flex flex-col overflow-hidden rounded-lg bg-white">
      {p.id === "idea-forge" ? (
        // Drawn from the agents' weekly snapshot, in Idea Forge's own dark theme.
        <div className="dark grid h-[270px] items-center overflow-hidden bg-[#04060B] text-foreground [&>a]:mx-auto [&>a]:w-full [&>a]:max-w-[420px] [&>a]:border-0">
          <PortfolioVisual snapshot={getIdeaForgeSnapshot()} />
        </div>
      ) : (
        <Cover project={p} height="h-[270px]" sizes="(min-width: 960px) 560px, 100vw" priority={priority} />
      )}
      <div className="flex flex-1 flex-col gap-[18px] p-[clamp(22px,2.6vw,34px)]">
        <div>
          <div className="text-[15px] font-bold text-flame-text">{p.cardStatus ?? p.status}</div>
          <h2 className="font-heading text-[clamp(32px,3.4vw,42px)] font-bold leading-[1.05]">{p.name}</h2>
          <p className="mt-2 text-[19px] leading-[1.45]">{p.blurb}</p>
        </div>
        <CollapsibleDetails label="Tech, objective and next step">
          <div className="space-y-[18px] max-md:pb-2 max-md:pt-1">
            <Tags items={p.cardStack ?? p.techStack} />
            <dl className="grid gap-3.5">
              {p.objective && <Fact label="Learning objective">{p.objective}</Fact>}
              {p.nextStep && <Fact label="Next step">{p.nextStep}</Fact>}
            </dl>
          </div>
        </CollapsibleDetails>
        <Link href={projectHref(p)} className="link mt-auto py-2.5">
          {p.name}: {p.id === "idea-forge" ? "see the agents live" : "full details"}
        </Link>
      </div>
    </article>
  );
}

function SmallCard({ project: p }: { project: PortfolioSection }) {
  return (
    <article
      id={p.id}
      className={`flex min-w-0 flex-col overflow-hidden rounded-lg bg-white ${p.wide ? "flex-[2_1_520px]" : "flex-[1_1_300px]"} max-sm:basis-full`}
    >
      <Cover project={p} height="h-[210px]" sizes={p.wide ? "(min-width: 960px) 760px, 100vw" : "(min-width: 960px) 380px, 100vw"} />
      <div className="flex flex-1 flex-col gap-3.5 p-[22px]">
        <div>
          <div className="text-[15px] font-semibold text-slate">{p.cardStatus ?? p.status}</div>
          <h3 className="mt-0.5 font-heading text-[25px] font-bold leading-tight">{p.name}</h3>
          <p className="mt-1.5">{p.blurb}</p>
        </div>
        <Tags items={p.cardStack ?? p.techStack} />
        <Link href={projectHref(p)} className="link mt-auto py-2.5">{p.name}: full details</Link>
      </div>
    </article>
  );
}

export default function PortfolioPage() {
  const placed = (where: PortfolioSection["placement"]) => portfolioSections.filter((p) => p.placement === where);

  return (
    <>
      <PageTop title="Projects" intro="What each one does, what it’s built with, what I wanted to learn, and what comes next." />
      <div className="wrap grid grid-cols-[repeat(auto-fit,minmax(min(100%,440px),1fr))] gap-6 pt-[clamp(32px,4vw,52px)]">
        {placed("main").map((p, i) => <MainCard key={p.id} project={p} priority={i === 0} />)}
      </div>
      <CollapsibleSection
        id="earlier"
        title="Client work and earlier projects"
        className="max-md:mt-8 max-md:border-t"
        innerClassName="wrap pt-[clamp(48px,6vw,80px)] max-md:py-3"
        headingClassName="h2 max-md:!text-2xl md:mb-6"
        contentClassName="max-md:pb-6 max-md:pt-3"
      >
        <div className="flex flex-wrap gap-5">{placed("earlier").map((p) => <SmallCard key={p.id} project={p} />)}</div>
      </CollapsibleSection>
      <CollapsibleSection
        id="bench"
        title="Also on the bench"
        className="max-md:mb-10 max-md:border-y"
        innerClassName="wrap pb-[clamp(48px,6vw,84px)] pt-[clamp(48px,6vw,72px)] max-md:py-3"
        headingClassName="h2 max-md:!text-2xl md:mb-[22px]"
        contentClassName="max-md:pt-3"
      >
        <ul>
          {placed("bench").map((p) => (
            <li key={p.id} id={p.id} className="flex flex-wrap items-baseline gap-x-8 gap-y-0.5 border-t py-[17px]">
              <h3 className="flex-[1_1_200px] font-heading text-[22px] font-semibold leading-tight">
                <Link href={projectHref(p)} className="underline underline-offset-4 hover:text-flame-text">{p.name}</Link>
              </h3>
              <div className="min-w-0 flex-[3_1_380px] max-sm:basis-full">
                {p.blurb}
                <div className="text-[15px] text-slate">{p.techStack.slice(0, 3).join(", ")}</div>
              </div>
              <div className="flex-[0_0_90px] text-[15px] font-semibold text-slate">{p.status}</div>
            </li>
          ))}
        </ul>
      </CollapsibleSection>
    </>
  );
}
