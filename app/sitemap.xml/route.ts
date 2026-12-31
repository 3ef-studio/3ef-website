import { NextResponse } from "next/server";
import { getAllPosts } from "@/lib/posts";
import { portfolioSections, projectHref } from "@/lib/portfolio";
import { SITE } from "@/lib/site";

type UrlItem = {
  loc: string;
  changefreq: string;
  priority: string;
  lastmod?: string; // ← optional
};

export async function GET() {
  const posts = getAllPosts();
  const urls: UrlItem[] = [
  { loc: SITE.url, changefreq: "weekly", priority: "1.0" },
  { loc: `${SITE.url}/blog`, changefreq: "weekly", priority: "0.8" },
  { loc: `${SITE.url}/portfolio`, changefreq: "monthly", priority: "0.8" },
  ...portfolioSections.map((p) => ({
    loc: `${SITE.url}${projectHref(p)}`,
    changefreq: p.id === "idea-forge" ? "weekly" : "monthly",
    priority: "0.7",
  })),
  { loc: `${SITE.url}/build-log`, changefreq: "weekly", priority: "0.8" },
  { loc: `${SITE.url}/lessons`, changefreq: "monthly", priority: "0.7" },
  { loc: `${SITE.url}/about`, changefreq: "yearly", priority: "0.5" },
  ...posts.map((p) => ({
    loc: `${SITE.url}/blog/${p.slug}`,
    changefreq: "monthly",
    priority: "0.7",
    lastmod: new Date(p.date).toISOString(),
  })),
];

  const xml =
`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `
  <url>
    <loc>${u.loc}</loc>
    ${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ""}
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`).join("")}
</urlset>`;

  return new NextResponse(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}

