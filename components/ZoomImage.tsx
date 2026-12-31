// components/ZoomImage.tsx
"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { PortfolioImage } from "@/lib/portfolio";

/** A screenshot with a caption. Opens full size in a native dialog, which handles Escape and focus. */
export default function ZoomImage({ src, alt, caption, sizes }: PortfolioImage & { sizes: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [opened, setOpened] = useState(false);

  return (
    <figure className="m-0">
      <button
        type="button"
        onClick={() => {
          setOpened(true);
          dialog.current?.showModal();
        }}
        className="block w-full cursor-zoom-in overflow-hidden rounded-md bg-navy-deep"
      >
        <Image src={src} alt={`${alt}. Enlarge.`} width={1200} height={800} sizes={sizes} className="h-auto w-full" />
      </button>
      {caption && <figcaption className="mt-2 text-[15px]">{caption}</figcaption>}
      <dialog
        ref={dialog}
        aria-label={alt}
        onClick={() => dialog.current?.close()}
        className="m-auto w-[min(96vw,1400px)] bg-transparent p-0 text-cream backdrop:bg-[#04121e]/90"
      >
        <form method="dialog" className="flex justify-end pb-2">
          <button className="min-h-11 rounded-md bg-cream px-5 font-bold text-ink">Close</button>
        </form>
        {opened && (
          // The original file: this view exists to read the detail.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt={alt} className="mx-auto max-h-[84vh] w-auto max-w-full rounded-md" />
        )}
      </dialog>
    </figure>
  );
}
