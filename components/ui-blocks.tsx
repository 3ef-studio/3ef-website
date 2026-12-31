// components/ui-blocks.tsx
//
// Small shared pieces for the paper pages.

import Link from "next/link";
import { CollapsibleSection } from "@/components/Collapse";

/** Navy page top with the h1 and one intro line. Sits flush under the header. */
export function PageTop({ title, intro, children }: { title: string; intro: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="bg-navy text-cream">
      <section className="wrap pb-[clamp(36px,5vw,60px)] pt-[clamp(24px,4vw,52px)]">
        <h1 className="h1 max-w-[16em]">{title}</h1>
        <p className="mt-[18px] max-w-[36em] text-[19px] text-mist">{intro}</p>
        {children}
      </section>
    </div>
  );
}

export function Tags({ items, dark = false }: { items: string[]; dark?: boolean }) {
  return (
    <ul aria-label="Built with" className="flex flex-wrap gap-2">
      {items.map((t) => (
        <li
          key={t}
          className={`rounded-[5px] px-[11px] py-1 text-sm font-semibold ${dark ? "bg-[#1D4663] text-cream" : "bg-sand text-ink"}`}
        >
          {t}
        </li>
      ))}
    </ul>
  );
}

/** A band with its heading in a left column and content on the right. With `fold`, it starts closed on phones. */
export function Band({
  id,
  title,
  tone = "paper",
  fold = false,
  children,
}: {
  id: string;
  title: string;
  tone?: "paper" | "white" | "navy" | "teal";
  fold?: boolean;
  children: React.ReactNode;
}) {
  const tones = { paper: "", white: "bg-white", navy: "bg-navy text-cream", teal: "bg-teal text-white" };
  const layout = "wrap section-y flex flex-wrap gap-x-16 gap-y-5";
  const column = "min-w-0 flex-[1_1_260px]";
  const size = "h2 !text-[clamp(28px,3.2vw,40px)]";
  const content = "min-w-0 flex-[2.4_1_520px] max-md:basis-full";
  if (fold) {
    return (
      <CollapsibleSection
        id={id}
        title={title}
        className={`${tones[tone]} max-md:border-t`}
        innerClassName={layout}
        headClassName={`${column} max-md:basis-full`}
        headingClassName={`${size} max-md:!text-2xl`}
        contentClassName={content}
      >
        {children}
      </CollapsibleSection>
    );
  }
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={tones[tone]}>
      <div className={layout}>
        <h2 id={`${id}-title`} className={`${size} ${column}`}>
          {title}
        </h2>
        <div className={content}>{children}</div>
      </div>
    </section>
  );
}

/** Internal links use the router; anything else is a plain link. */
export function SmartLink({ href, className, children }: { href: string; className?: string; children: React.ReactNode }) {
  return href.startsWith("/") ? (
    <Link href={href} className={className}>
      {children}
    </Link>
  ) : (
    <a href={href} className={className}>
      {children}
    </a>
  );
}
