// app/blog/page.tsx
import type { Metadata } from "next";
import Link from "next/link";
import { PageTop } from "@/components/ui-blocks";
import { longDay } from "@/lib/activity";
import { getAllPosts, type PostMeta } from "@/lib/posts";

export const metadata: Metadata = {
  title: "Writing",
  description: "Longer notes on building software with AI agents, side projects, and what didn’t work.",
  alternates: { canonical: "/blog" },
};

// Posts from when 3EF was a website-audit business. Still true, but not what the site is about now.
const isWebsitePost = (p: PostMeta) => p.tags?.includes("audit") ?? false;

function PostList({ posts }: { posts: PostMeta[] }) {
  return (
    <ul>
      {posts.map((p) => (
        <li key={p.slug} className="flex flex-wrap gap-x-8 gap-y-1 border-t py-6">
          <div className="flex-[0_0_150px] pt-1 text-[15px] text-slate">{longDay(p.date)}</div>
          <div className="min-w-0 flex-[1_1_420px] max-sm:basis-full">
            <h3 className="font-heading text-2xl font-semibold leading-tight">
              <Link href={`/blog/${p.slug}`} className="underline decoration-sand-line underline-offset-4 hover:text-flame-text">{p.title}</Link>
            </h3>
            {p.summary && <p className="mt-1.5 max-w-[42em]">{p.summary}</p>}
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function BlogPage() {
  const posts = getAllPosts();
  return (
    <>
      <PageTop title="Writing" intro="Longer notes on building with AI agents, running side projects, and what didn’t work." />
      <div className="wrap section-y space-y-16">
        <section aria-labelledby="notes">
          <h2 id="notes" className="h2 mb-6">Notes from building</h2>
          <PostList posts={posts.filter((p) => !isWebsitePost(p))} />
        </section>
        <section aria-labelledby="websites">
          <h2 id="websites" className="h2 mb-6">On small business websites</h2>
          <PostList posts={posts.filter(isWebsitePost)} />
        </section>
        <p className="border-t pt-6 text-slate">
          Looking for the domain newsletter? It’s parked, and the{" "}
          <Link href="/newsletter/domains/archive" className="link">past issues</Link> are still here.
        </p>
      </div>
    </>
  );
}
