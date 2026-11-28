import type { MetadataRoute } from "next";

import { blogPosts, projects } from "@/lib/site-data";
import { SITE_URL } from "@/lib/site-metadata";
import { getAllInternships, type Internship } from "@/lib/strapi";

export const revalidate = 3600;

function pageUrl(path: string) {
  if (!path || path === "/") return SITE_URL;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

function parseDate(value: string | undefined): Date | undefined {
  if (!value) return undefined;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return undefined;
  return new Date(Date.UTC(parsed.getFullYear(), parsed.getMonth(), parsed.getDate()));
}

function parseTimestamp(value: string | undefined): Date | undefined {
  if (!value) return undefined;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

function latest(dates: (Date | undefined)[]): Date | undefined {
  const valid = dates.filter((d): d is Date => Boolean(d));
  if (valid.length === 0) return undefined;
  return new Date(Math.max(...valid.map((d) => d.getTime())));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const internships: Internship[] = await getAllInternships().catch((error: unknown) => {
    console.error("[sitemap] getAllInternships failed; internship URLs omitted", error);
    return [];
  });
  const seenInternshipSlugs = new Set<string>();

  const blogPages: MetadataRoute.Sitemap = blogPosts.map((post) => ({
    url: pageUrl(`/blogs/${post.slug}`),
    lastModified: parseDate(post.date),
  }));

  const internshipPages: MetadataRoute.Sitemap = internships.flatMap((internship) => {
    const slug = internship.slug?.trim();
    if (!slug || seenInternshipSlugs.has(slug)) return [];
    seenInternshipSlugs.add(slug);

    const lastModified = parseTimestamp(internship.updatedAt ?? internship.publishedAt);
    return [
      {
        url: pageUrl(`/internships/${slug}`),
        ...(lastModified ? { lastModified } : {}),
      },
    ];
  });

  // Listing pages change when their content does: use the newest item date we actually know.
  const latestBlog = latest(blogPages.map((p) => p.lastModified as Date | undefined));
  const latestInternship = latest(internshipPages.map((p) => p.lastModified as Date | undefined));

  const staticPages: MetadataRoute.Sitemap = [
    { url: pageUrl("/") },
    { url: pageUrl("/about") },
    { url: pageUrl("/projects") },
    { url: pageUrl("/internships"), ...(latestInternship ? { lastModified: latestInternship } : {}) },
    { url: pageUrl("/blogs"), ...(latestBlog ? { lastModified: latestBlog } : {}) },
    { url: pageUrl("/contact") },
  ];

  const projectPages: MetadataRoute.Sitemap = projects.map((project) => ({
    url: pageUrl(`/projects/${project.slug}`),
  }));

  return [...staticPages, ...projectPages, ...blogPages, ...internshipPages];
}
