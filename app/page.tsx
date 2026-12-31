// app/page.tsx
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import ActivityLanes from "@/components/ActivityLanes";
import { CollapsibleSection } from "@/components/Collapse";
import { getBuildLog, longDay, projectName, shortDay } from "@/lib/activity";
import { QUESTIONS } from "@/lib/lessons";
import { portfolioSections, projectHref } from "@/lib/portfolio";
import { getLatestPosts } from "@/lib/posts";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function HomePage() {
  const [latest] = getBuildLog();
  const featured = portfolioSections.find((p) => p.featured);
  const [newest, ...older] = getLatestPosts(3);

  return (
    <>
      <div className="bg-navy text-cream">
        <section className="wrap flex flex-wrap-reverse items-center gap-x-12 gap-y-7 pb-[clamp(40px,6vw,72px)] pt-[clamp(20px,4vw,48px)]">
          <div className="min-w-0 flex-[1_1_420px] max-sm:basis-full">
            <h1 className="h1 !text-[clamp(40px,5.4vw,68px)] !leading-[1.02]">
              I build software with AI agents and show what happened
            </h1>
            <p className="mt-[22px] max-w-[32em] text-[19px] text-mist">
              Working projects, the commits behind them, and what each one taught me. The parts that failed are here too.
            </p>
            <div className="mt-[30px] flex flex-wrap gap-3.5">
              <Link href="/build-log" className="btn btn-flame">See the latest work</Link>
              <Link href="/portfolio" className="btn btn-ghost">Browse the projects</Link>
            </div>
          </div>
          <div className="min-w-0 flex-[1_1_400px] max-sm:basis-full">
            <Image
              src="/brand/eagles-on-navy.svg"
              alt="Three eagles in flight, the Three Eagles Forge mark"
              width={638}
              height={436}
              priority
              unoptimized
              className="mx-auto h-auto w-full max-w-[580px]"
            />
          </div>
        </section>
      </div>

      <ActivityLanes />

      <section aria-labelledby="latest" className="wrap section-y flex flex-wrap gap-x-16 gap-y-7">
        <div className="min-w-0 flex-[1_1_260px]">
          <h2 id="latest" className="h2">Latest from the forge</h2>
          <p className="mt-3.5 text-slate">Week of {shortDay(latest.start)}. Merged work, in plain words.</p>
          <p className="mt-[18px]"><Link href="/build-log" className="link">Read the full build log</Link></p>
        </div>
        <ul className="min-w-0 flex-[2_1_520px] max-sm:basis-full">
          {latest.entries.slice(0, 3).map((e, i) => (
            <li key={e.title} className={`flex flex-wrap gap-x-6 gap-y-1 py-[18px] ${i ? "border-t" : "border-t-2 border-ink"}`}>
              <div className="flex-[0_0_120px] font-bold text-teal-dark">{projectName(e.project)}</div>
              <div className="min-w-0 flex-[1_1_300px]">
                <h3 className="font-heading text-[19px] font-bold leading-snug">{e.title}</h3>
                <p>{e.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <CollapsibleSection
        id="questions"
        title="Every project started with a question"
        className="bg-teal text-white"
        innerClassName="wrap section-y"
        headingClassName="h2 max-md:!text-2xl md:max-w-[18em]"
      >
        <ul className="mt-9 grid max-md:mt-5 grid-cols-[repeat(auto-fit,minmax(min(100%,250px),1fr))] gap-x-8 gap-y-9">
          {QUESTIONS.filter((q) => q.homeAnswer).map((q) => (
            <li key={q.question} className="border-t-[3px] border-white pt-3.5">
              <div className="text-[15px]">{q.project}, {q.when}</div>
              <h3 className="h3 mb-2 mt-1.5">{q.question}</h3>
              <p>{q.homeAnswer}</p>
            </li>
          ))}
        </ul>
        <p className="mt-9"><Link href="/lessons" className="font-bold underline underline-offset-2">See what I learned from each one</Link></p>
      </CollapsibleSection>

      {featured?.cover && (
        <section aria-labelledby="featured" className="wrap section-y flex flex-wrap items-center gap-x-14 gap-y-8">
          <div className="min-w-0 flex-[1_1_340px] max-sm:basis-full">
            <div className="font-bold text-flame-text">Newest project</div>
            <h2 id="featured" className="mt-1.5 font-heading text-[clamp(34px,4.4vw,52px)] font-bold leading-[1.04]">{featured.name}</h2>
            <p className="mt-3.5 text-[19px]">{featured.blurb}</p>
            <div className="mt-6 flex flex-wrap gap-3.5">
              <Link href={projectHref(featured)} className="btn bg-ink text-white hover:bg-navy-mid">Read the story</Link>
              {featured.liveUrl && <a href={featured.liveUrl} className="btn border-2 border-ink hover:bg-white">Try it</a>}
            </div>
          </div>
          <div className="relative h-[clamp(260px,40vw,420px)] min-w-0 flex-[1.4_1_440px] overflow-hidden rounded-lg border bg-white max-sm:basis-full">
            <Image src={featured.cover.src} alt={featured.cover.alt} fill sizes="(min-width: 1000px) 640px, 100vw" className="object-cover object-left-top" />
          </div>
        </section>
      )}

      <div className="bg-white">
        <div className="wrap section-y flex flex-wrap gap-x-16 gap-y-10">
          <section aria-labelledby="writing" className="min-w-0 flex-[2_1_480px] max-sm:basis-full">
            <h2 id="writing" className="h2 mb-5">Writing</h2>
            <ul>
              {[newest, ...older].map((p, i) => (
                <li key={p.slug} className={`py-[18px] ${i ? "border-t" : "border-t-2 border-ink"}`}>
                  <Link href={`/blog/${p.slug}`} className={`font-heading font-semibold leading-tight underline underline-offset-4 hover:text-flame-text ${i ? "text-xl" : "text-2xl"}`}>
                    {p.title}
                  </Link>
                  <div className="mt-1.5 text-[15px] text-slate">{longDay(p.date)}</div>
                </li>
              ))}
            </ul>
            <p className="border-t pt-[18px]"><Link href="/blog" className="link">All writing</Link></p>
          </section>
          <section aria-labelledby="follow" className="min-w-0 flex-[1_1_280px]">
            <h2 id="follow" className="font-heading text-[26px] font-bold leading-tight">Follow the work</h2>
            <p className="mb-2 mt-3.5">Findings and charts go on X. Public code is on GitHub.</p>
            <ul>
              <li><a href="https://x.com/3EF_Studio" className="link inline-block py-2">@3EF_Studio on X</a></li>
              <li><a href="https://github.com/3ef-studio" className="link inline-block py-2">3ef-studio on GitHub</a></li>
              <li><a href="/feed.xml" className="link inline-block py-2">RSS feed</a></li>
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}
