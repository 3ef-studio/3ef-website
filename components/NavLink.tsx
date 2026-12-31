// components/NavLink.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export default function NavLink({ href, children }: { href: string; children: ReactNode }) {
  const pathname = usePathname();
  const isActive = pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      aria-current={pathname === href ? "page" : isActive ? "true" : undefined}
      className={`border-b-[3px] pb-[7px] pt-2.5 transition-colors hover:border-flame ${isActive ? "border-flame text-white" : "border-transparent"}`}
    >
      {children}
    </Link>
  );
}
