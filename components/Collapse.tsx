// components/Collapse.tsx
//
// Sections that fold away on phones. On wider screens they are always open and
// the toggle is hidden. The content is always in the HTML, so search engines and
// visitors without JavaScript still get it (see .fold in app/globals.css).
"use client";

import { ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

/** Open state, plus opening (and scrolling) when a link points at something inside. */
function useFold(defaultOpen: boolean) {
  const [open, setOpen] = useState(defaultOpen);
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const reveal = (hash: string) => {
      const target = hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
      if (!target || !root.current?.contains(target)) return;
      setOpen(true);
      requestAnimationFrame(() => requestAnimationFrame(() => target.scrollIntoView()));
    };
    const onHash = () => reveal(window.location.hash);
    // Tapping a link to the hash already in the address fires no hashchange.
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element).closest?.('a[href^="#"]');
      if (link) reveal(link.getAttribute("href") ?? "");
    };
    const first = requestAnimationFrame(onHash);
    window.addEventListener("hashchange", onHash);
    document.addEventListener("click", onClick);
    return () => {
      cancelAnimationFrame(first);
      window.removeEventListener("hashchange", onHash);
      document.removeEventListener("click", onClick);
    };
  }, []);

  return { open, toggle: () => setOpen((o) => !o), root };
}

function Chevron({ open }: { open: boolean }) {
  return (
    <ChevronDown
      aria-hidden="true"
      className={`h-7 w-7 shrink-0 transition-transform motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
    />
  );
}

export function CollapsibleSection({
  id,
  title,
  defaultOpen = false,
  className = "",
  innerClassName,
  headClassName = "",
  headingClassName,
  note,
  contentClassName = "",
  children,
}: {
  id: string;
  title: string;
  defaultOpen?: boolean;
  className?: string;
  innerClassName: string;
  /** Wraps the heading and its note */
  headClassName?: string;
  headingClassName: string;
  /** Small text under the heading, always visible */
  note?: React.ReactNode;
  contentClassName?: string;
  children: React.ReactNode;
}) {
  const { open, toggle, root } = useFold(defaultOpen);
  return (
    <section id={id} ref={root} aria-labelledby={`${id}-title`} className={className}>
      <div className={`${innerClassName} ${open ? "" : "max-md:!py-2"}`}>
        <div className={headClassName}>
          <h2 id={`${id}-title`} className={headingClassName}>
            <span className="max-md:hidden">{title}</span>
            <button
              type="button"
              aria-expanded={open}
              aria-controls={`${id}-content`}
              onClick={toggle}
              className="flex min-h-12 w-full items-center justify-between gap-4 text-left md:hidden"
            >
              {title}
              <Chevron open={open} />
            </button>
          </h2>
          {note}
        </div>
        <div id={`${id}-content`} className={`${contentClassName} ${open ? "" : "fold"}`}>
          {children}
        </div>
      </div>
    </section>
  );
}

/** A small "show more" inside a card. */
export function CollapsibleDetails({ label, className = "", children }: { label: string; className?: string; children: React.ReactNode }) {
  const { open, toggle, root } = useFold(false);
  const id = useId();
  return (
    <div ref={root as React.RefObject<HTMLDivElement>} className={className}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={toggle}
        className="flex min-h-11 w-full items-center justify-between gap-4 border-t text-left font-bold text-teal-dark md:hidden"
      >
        {label}
        <Chevron open={open} />
      </button>
      <div id={id} className={open ? "" : "fold"}>
        {children}
      </div>
    </div>
  );
}
