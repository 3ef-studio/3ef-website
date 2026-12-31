// app/blog/[slug]/page.tsx
import fs from "node:fs";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import matter from "gray-matter";
import {
  getAllPostSlugs,
  getPostMeta,
  resolvePostFile,
} from "@/lib/posts";
import { longDay } from "@/lib/activity";
import { markdownToHtml } from "@/lib/markdown";

export async function generateStaticParams() {
  return getAllPostSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!slug) return { title: "Post", description: "" };

  try {
    const meta = getPostMeta(slug);
    return {
      title: meta.title,
      description: meta.summary ?? "",
      alternates: { canonical: `/blog/${slug}` },
      openGraph: {
        type: "article",
        title: meta.title,
        description: meta.summary ?? "",
        url: `/blog/${slug}`,
        images: [{ url: meta.image && meta.image !== "/images/logo.jpg" ? meta.image : "/og-image.png" }],
      },
    };
  } catch {
    return { title: "Post", description: "" };
  }
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!slug) return notFound();

  const file = resolvePostFile(slug);
  if (!file) return notFound();

  const raw = fs.readFileSync(file, "utf8");
  const { content, data } = matter(raw);
  const html = await markdownToHtml(content);
  // Older posts use the logo as a stand-in image. The header already shows it.
  const image = data.image && data.image !== "/images/logo.jpg" ? (data.image as string) : null;

  return (
    <article>
      <header className="bg-navy text-cream">
        <div className="wrap pb-[clamp(36px,5vw,60px)] pt-[clamp(24px,4vw,48px)]">
          <p className="text-[15px] text-mist">
            <Link href="/blog" className="hover:text-white hover:underline">Writing</Link>
            {data.date ? ` / ${longDay(data.date as string)}` : null}
          </p>
          <h1 className="h1 mt-4 max-w-[18em] !text-[clamp(34px,4.6vw,56px)]">{(data.title as string) ?? slug}</h1>
          {data.summary && <p className="mt-[18px] max-w-[38em] text-[19px] text-mist">{data.summary as string}</p>}
        </div>
      </header>

      <div className={`wrap section-y grid grid-cols-[minmax(0,1fr)] items-start gap-10 ${image ? "md:grid-cols-[minmax(0,1fr)_minmax(240px,340px)]" : ""}`}>
        <div className="prose prose-lg max-w-[42rem]" dangerouslySetInnerHTML={{ __html: html }} />
        {image && (
          <aside className="overflow-hidden rounded-lg md:sticky md:top-8">
            <Image
              src={image}
              alt={(data.imageAlt as string) ?? (data.title as string) ?? slug}
              width={680}
              height={906}
              className="aspect-[3/4] h-auto w-full object-cover"
              sizes="(min-width: 768px) 340px, 100vw"
            />
          </aside>
        )}
      </div>

      <nav aria-label="Keep reading" className="bg-white">
        <div className="wrap flex flex-wrap gap-x-8 py-8">
          <Link href="/blog" className="link py-2">More writing</Link>
          <Link href="/lessons" className="link py-2">Lessons</Link>
          <Link href="/portfolio" className="link py-2">Projects</Link>
        </div>
      </nav>
    </article>
  );
}
