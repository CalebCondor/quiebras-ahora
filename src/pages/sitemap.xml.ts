import type { APIRoute } from "astro";
import { getBlogPosts } from "../data/blog";
import { parseSpanishDateToIso, toAbsoluteUrl } from "../lib/seo";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export const GET: APIRoute = () => {
  const posts = getBlogPosts();
  const today = new Date().toISOString().split("T")[0];

  const staticPages = [
    { loc: toAbsoluteUrl("/"), lastmod: today, changefreq: "weekly", priority: "1.0" },
    { loc: toAbsoluteUrl("/home"), lastmod: today, changefreq: "weekly", priority: "1.0" },
    { loc: toAbsoluteUrl("/blog"), lastmod: today, changefreq: "weekly", priority: "0.9" },
  ];

  const blogEntries = posts.map((post) => ({
    loc: toAbsoluteUrl(`/blog/${post.slug}`),
    lastmod: parseSpanishDateToIso(post.updatedDate || post.date) || today,
    changefreq: "monthly",
    priority: "0.8",
  }));

  const urls = [...staticPages, ...blogEntries]
    .map(
      (entry) => `  <url>
    <loc>${escapeXml(entry.loc)}</loc>
    <lastmod>${entry.lastmod}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
    },
  });
};
