// components/Header.tsx
import Image from "next/image";
import Link from "next/link";
import NavLink from "@/components/NavLink";

const LINKS = [
  { href: "/portfolio", label: "Projects" },
  { href: "/build-log", label: "Build log" },
  { href: "/lessons", label: "Lessons" },
  { href: "/blog", label: "Writing" },
];

export default function Header() {
  return (
    <header className="bg-navy text-cream">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-8 gap-y-1.5 py-[18px]">
        <Link href="/" className="flex min-h-11 items-center gap-3 font-heading text-xl font-bold">
          <Image src="/brand/eagles-on-navy.svg" alt="" width={54} height={37} unoptimized />
          Three Eagles Forge
        </Link>
        <nav aria-label="Main" className="flex flex-wrap gap-x-[26px] text-base font-semibold">
          {LINKS.map((l) => (
            <NavLink key={l.href} href={l.href}>
              {l.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
