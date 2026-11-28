import { NextResponse, type NextRequest } from "next/server";

import { blogPosts, projects } from "@/lib/site-data";

/**
 * Unknown blog/project slugs must answer with a real 404 status. The pages call notFound(),
 * but the root loading.tsx boundary streams a 200 shell first (a soft 404 for crawlers).
 * Slugs for these sections are static, so they are checked here before rendering and
 * unknown ones are rewritten to a path no route matches, which renders app/not-found.tsx
 * with status 404 (same UI as before).
 */
const knownSlugs: Record<string, Set<string>> = {
  blogs: new Set(blogPosts.map((post) => post.slug)),
  projects: new Set(projects.map((project) => project.slug)),
};

export function proxy(request: NextRequest) {
  const [, section, slug, ...rest] = request.nextUrl.pathname.split("/");
  const slugs = knownSlugs[section];
  // Only single-segment detail URLs; deeper paths include public assets such as
  // /projects/icons/*.svg and must pass through untouched.
  if (!slugs || !slug || rest.length > 0 || slug.includes(".")) return NextResponse.next();

  let decoded = slug;
  try {
    decoded = decodeURIComponent(slug);
  } catch {
    /* malformed escape: treat as unknown */
  }

  if (!slugs.has(decoded)) {
    const url = request.nextUrl.clone();
    url.pathname = "/__not-found";
    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/blogs/:slug", "/projects/:slug"],
};
