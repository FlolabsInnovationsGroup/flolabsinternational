import type { Metadata } from "next";

/** Canonical origin. Must match the Vercel primary domain (apex 308-redirects to www). */
export const SITE_URL = "https://www.flolabs.international";

export const SITE_NAME = "FloLabs International";

export const SITE_TITLE = "FloLabs International | Innovation in AI & Robotics";

export const SITE_DESCRIPTION =
  "FloLabs International is an incubator launching ambitious projects across AI and robotics, pairing experiential learning with real venture execution.";

export const SITE_OG_IMAGE = "/og-image.png";

export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

export const siteMetadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: "%s | FloLabs International",
  },
  description: SITE_DESCRIPTION,
  openGraph: {
    type: "website" as const,
    locale: "en_US",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [
      {
        url: SITE_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "FloLabs International — Innovation in AI & Robotics",
      },
    ],
  },
  twitter: {
    card: "summary_large_image" as const,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [SITE_OG_IMAGE],
  },
};

/** Search results cut titles at roughly 60 characters. */
const MAX_TITLE_LENGTH = 60;

/** Brand suffix for titles where the full site name would not fit. */
const SHORT_BRAND = "FloLabs";

/** "Title | FloLabs International", else "Title | FloLabs", else the bare title, whichever fits first. */
function brandedPageTitle(title: string): string {
  for (const brand of [SITE_NAME, SHORT_BRAND]) {
    const branded = `${title} | ${brand}`;
    if (branded.length <= MAX_TITLE_LENGTH) return branded;
  }
  return title;
}

type PageMetadataInput = {
  /**
   * Page title without the brand suffix (added here). Omit for the home page.
   * The suffix is shortened, then dropped, when it would push the title past MAX_TITLE_LENGTH.
   */
  title?: string;
  description: string;
  /** Path relative to SITE_URL, e.g. "/about". Used for canonical and og:url. */
  path: string;
  openGraph?: Metadata["openGraph"];
  robots?: Metadata["robots"];
};

/** Per-page metadata: title, description, self-referencing canonical, and OG/Twitter cards. */
export function pageMetadata({
  title,
  description,
  path,
  openGraph,
  robots,
}: PageMetadataInput): Metadata {
  const fullTitle = title ? brandedPageTitle(title) : SITE_TITLE;

  return {
    ...(title ? { title: { absolute: fullTitle } } : {}),
    description,
    alternates: { canonical: path },
    openGraph: {
      ...siteMetadata.openGraph,
      title: fullTitle,
      description,
      url: path,
      ...openGraph,
    } as Metadata["openGraph"],
    twitter: {
      ...siteMetadata.twitter,
      title: fullTitle,
      description,
    },
    ...(robots ? { robots } : {}),
  };
}

export function absoluteUrl(path: string): string {
  if (!path || path === "/") return `${SITE_URL}/`;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Truncate plain text to roughly `max` characters on a word boundary. */
export function truncateText(text: string, max = 155): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > 80 ? cut.slice(0, lastSpace) : cut).replace(/[\s,;:.-]+$/, "")}…`;
}

/** Parse a human date like "September 11, 2025" into YYYY-MM-DD (UTC, no TZ drift). */
export function isoDate(value: string | undefined): string | undefined {
  if (!value) return undefined;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return undefined;
  const y = parsed.getFullYear();
  const m = String(parsed.getMonth() + 1).padStart(2, "0");
  const d = String(parsed.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

type BreadcrumbItem = { name: string; path: string };

export function breadcrumbJsonLd(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}
