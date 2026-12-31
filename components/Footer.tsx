// components/Footer.tsx
import Link from "next/link";

export default function Footer() {
  const link = "inline-block py-2 hover:text-white hover:underline";
  return (
    <footer className="bg-navy-deep text-mist">
      <div className="wrap flex flex-wrap items-start justify-between gap-x-10 gap-y-4 py-8 text-[15px]">
        <div className="space-y-1 py-2">
          <p>Three Eagles Forge, a personal project lab in Chicago</p>
          <p>Built with Claude, reviewed by Paul</p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-7">
          <Link href="/about" className={link}>About</Link>
          <a href="https://x.com/3EF_Studio" className={link}>X</a>
          <a href="https://github.com/3ef-studio" className={link}>GitHub</a>
          <a href="/feed.xml" className={link}>RSS</a>
        </nav>
      </div>
    </footer>
  );
}
