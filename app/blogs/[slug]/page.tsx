import Link from "next/link";
import { notFound } from "next/navigation";
import { BlogArticleContent } from "@/components/blog-article-content";
import { HomeScene } from "@/components/home-scene";
import { JsonLd } from "@/components/json-ld";
import {
  ProjectDetailExitLink,
  ProjectPanel,
  projectVisitSiteButtonClass,
} from "@/components/project-panel";
import { blogPosts, type BlogPost } from "@/lib/site-data";
import {
  ORGANIZATION_ID,
  SITE_NAME,
  SITE_URL,
  breadcrumbJsonLd,
  isoDate,
  pageMetadata,
  truncateText,
} from "@/lib/site-metadata";
import { noWidow } from "@/lib/typography";

type Props = {
  params: Promise<{ slug: string }>;
};

const tagClass =
  "rounded-full border border-primary/35 bg-primary/10 px-3 py-1 text-base font-medium text-primary dark:border-[#4d8fd4]/50 dark:bg-[#00349b]/40 dark:text-[#c5daf5]";

const blogMetaClass = "text-lg sm:text-xl";

const relatedLinkClass = `group block border border-border/80 bg-card/40 p-4 transition-[border-color,background-color] duration-200 hover:border-primary/40 hover:bg-card/60 dark:border-white/22 dark:bg-white/5 dark:hover:border-white/40 dark:hover:bg-white/10`;

export function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }));
}

function postTags(post: BlogPost) {
  return post.tags.map((tag) => tag.replace(/^#/, ""));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const post = blogPosts.find((item) => item.slug === slug);
  if (!post) notFound();

  return pageMetadata({
    title: post.metaTitle ?? post.title,
    description: truncateText(post.excerpt),
    path: `/blogs/${post.slug}`,
    openGraph: {
      type: "article",
      publishedTime: isoDate(post.date),
      authors: [post.author],
      tags: postTags(post),
    },
  });
}

/** Team bylines ("FloLabs ... Team") are the organization; named bylines are people. */
function authorJsonLd(author: string) {
  return /team/i.test(author)
    ? { "@type": "Organization", name: author, url: `${SITE_URL}/about` }
    : { "@type": "Person", name: author };
}

function blogPostingJsonLd(post: BlogPost) {
  const url = `${SITE_URL}/blogs/${post.slug}`;
  const published = isoDate(post.date);
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    ...(published ? { datePublished: published } : {}),
    author: authorJsonLd(post.author),
    publisher: {
      "@type": "Organization",
      "@id": ORGANIZATION_ID,
      name: SITE_NAME,
      logo: { "@type": "ImageObject", url: `${SITE_URL}/apple-icon.png` },
    },
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    url,
    image: `${SITE_URL}/og-image.png`,
    keywords: postTags(post).join(", "),
    inLanguage: "en",
  };
}

export default async function BlogDetailPage({ params }: Props) {
  const { slug } = await params;
  const post = blogPosts.find((item) => item.slug === slug);

  if (!post) {
    notFound();
  }

  const publishedIso = isoDate(post.date);

  return (
    <>
    <JsonLd data={blogPostingJsonLd(post)} />
    <JsonLd
      data={breadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Blogs", path: "/blogs" },
        { name: post.title, path: `/blogs/${post.slug}` },
      ])}
    />
    <HomeScene
      id={`blog-${post.slug}`}
      background="gradient"
      boldHeadline
      headingLevel="h1"
      headline={post.title}
      description={
        <div className="space-y-3">
          <p className={blogMetaClass}>{post.author}</p>
          <p className={blogMetaClass}>
            {publishedIso ? <time dateTime={publishedIso}>{post.date}</time> : post.date}
          </p>
          {post.tags.length > 0 ? (
            <div className="flex flex-wrap gap-2 pt-1">
              {post.tags.map((tag) => (
                <span key={`${post.slug}-${tag}`} className={tagClass}>
                  {tag.replace(/^#/, "")}
                </span>
              ))}
            </div>
          ) : null}
        </div>
      }
      centerContent
      centerIntroMaxWidthClass="max-w-5xl"
      headerAside={<ProjectDetailExitLink href="/blogs" label="Back to blogs" />}
    >
      <div className="flex w-full max-w-5xl flex-col gap-4 text-left md:gap-5">
        <BlogArticleContent post={post} />

        {post.relatedArticles.length > 0 ? (
          <ProjectPanel title="Related Articles" className="[&_h2]:text-xl">
            <div className="space-y-4">
              {post.relatedArticles.map((article) => {
                const relatedPost = blogPosts.find((item) => item.slug === article.slug);
                return (
                  <Link
                    key={article.slug}
                    href={`/blogs/${article.slug}`}
                    className={relatedLinkClass}
                  >
                    <h3 className="text-xl font-semibold text-foreground transition-colors group-hover:text-primary dark:text-white dark:group-hover:text-white/90">
                      {article.title}
                    </h3>
                    {relatedPost ? (
                      <p className="mt-2 text-lg leading-relaxed">{noWidow(relatedPost.excerpt)}</p>
                    ) : null}
                    <p className="mt-2 text-base opacity-80">{article.date}</p>
                  </Link>
                );
              })}
            </div>
          </ProjectPanel>
        ) : null}

        {post.ctaTitle && post.ctaText && post.ctaLabel && post.ctaHref ? (
          <>
            <ProjectPanel title={post.ctaTitle} className="[&_h2]:text-xl">
              <p className="text-lg leading-relaxed">{noWidow(post.ctaText)}</p>
            </ProjectPanel>
            <div className="pt-1">
              <Link href={post.ctaHref} className={projectVisitSiteButtonClass}>
                <span>{post.ctaLabel}</span>
                <span
                  aria-hidden
                  className="ml-2.5 translate-y-px text-base font-normal normal-case tracking-normal"
                >
                  →
                </span>
              </Link>
            </div>
          </>
        ) : null}
      </div>
    </HomeScene>
    </>
  );
}
