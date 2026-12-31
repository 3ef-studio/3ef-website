// components/ui-blocks.tsx
//
// Small shared pieces for the paper pages.

import Link from "next/link";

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

/** A band with its heading in a left column and content on the right. */
export function Band({
  id,
  title,
  tone = "paper",
  children,
}: {
  id: string;
  title: string;
  tone?: "paper" | "white" | "navy" | "teal";
  children: React.ReactNode;
}) {
  const tones = { paper: "", white: "bg-white", navy: "bg-navy text-cream", teal: "bg-teal text-white" };
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={tones[tone]}>
      <div className="wrap section-y flex flex-wrap gap-x-16 gap-y-5">
        <h2 id={`${id}-title`} className="h2 min-w-0 flex-[1_1_260px] !text-[clamp(28px,3.2vw,40px)]">
          {title}
        </h2>
        <div className="min-w-0 flex-[2.4_1_520px] max-sm:basis-full">{children}</div>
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
