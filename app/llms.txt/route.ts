import { blogPosts, projects } from "@/lib/site-data";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site-metadata";
import { getAllInternships } from "@/lib/strapi";

export const revalidate = 3600;

export async function GET() {
  const internships = await getAllInternships().catch((error: unknown) => {
    console.error("[llms.txt] getAllInternships failed", error);
    return [];
  });

  const body = [
    `# ${SITE_NAME}`,
    "",
    `> ${SITE_DESCRIPTION}`,
    "",
    "## Company",
    "",
    `- [Home](${SITE_URL}/)`,
    `- [About](${SITE_URL}/about)`,
    `- [Contact](${SITE_URL}/contact)`,
    "",
    "## Projects",
    "",
    ...projects.map((p) => `- [${p.name}](${SITE_URL}/projects/${p.slug}): ${p.summary}`),
    "",
    "## Blog",
    "",
    ...blogPosts.map((b) => `- [${b.title}](${SITE_URL}/blogs/${b.slug}): ${b.excerpt}`),
    "",
    "## Internships",
    "",
    `- [All internship positions](${SITE_URL}/internships)`,
    ...internships
      .filter((i) => i.slug?.trim() && i.title?.trim())
      .map((i) => `- [${i.title}](${SITE_URL}/internships/${i.slug})${i.status ? ` (${i.status})` : ""}`),
    "",
  ].join("\n");

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
