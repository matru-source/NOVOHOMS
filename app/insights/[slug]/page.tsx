import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CTA, PageHero } from "@/components/InnerPage";
import { FormattedContent } from "@/components/FormattedContent";
import { PropertyCard } from "@/components/PropertyCard";
import { Reveal } from "@/components/Reveal";
import { getAdminSession } from "@/lib/admin-auth";
import { ensureInitialArticles, getArticleBySlug, listArticles } from "@/lib/article-store";
import { listPublicOpportunities } from "@/lib/opportunity-store";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const session = await getAdminSession().catch(() => null);
  await ensureInitialArticles().catch(() => undefined);
  const article = await getArticleBySlug(slug, Boolean(session)).catch(() => null);
  if (!article) return { title: "Article Not Found" };

  const title = article.seoTitle || article.title;
  const description = article.seoDescription || article.shortDescription || article.title;
  const canonicalUrl = `https://novohoms.com/insights/${slug}`;
  const imageUrl = article.featuredImage.startsWith("http")
    ? article.featuredImage
    : `https://novohoms.com${article.featuredImage}`;

  return {
    title,
    description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      type: "article",
      images: [{ url: imageUrl, width: 1200, height: 630, alt: article.imageAlt || article.title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const session = await getAdminSession();
  const isAdmin = Boolean(session);

  await ensureInitialArticles().catch(() => undefined);
  const article = await getArticleBySlug(slug, isAdmin);
  if (!article) notFound();

  const [allArticles, allOpportunities] = await Promise.all([
    listArticles(false).catch(() => []),
    listPublicOpportunities().catch(() => []),
  ]);

  const relatedArticles = allArticles.filter((a) =>
    article.relatedArticles.includes(a.slug)
  );
  const relatedProperties = allOpportunities.filter((p) =>
    article.relatedProperties.includes(p.slug)
  );

  const pubDate = article.publishedAt
    ? new Date(article.publishedAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : null;
  const updDate = article.updatedAt
    ? new Date(article.updatedAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : null;

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.seoDescription || article.shortDescription || article.title,
    image: article.featuredImage.startsWith("http")
      ? article.featuredImage
      : `https://novohoms.com${article.featuredImage}`,
    datePublished: article.publishedAt || article.createdAt,
    dateModified: article.updatedAt,
    author: {
      "@type": "Organization",
      name: article.author || "NOVOHOMS Advisory",
    },
    publisher: {
      "@type": "Organization",
      name: "NOVOHOMS",
      logo: {
        "@type": "ImageObject",
        url: "https://novohoms.com/brand-mark.png",
      },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <PageHero
        eyebrow={`${article.category}${pubDate ? ` · ${pubDate}` : ""}`}
        title={article.title}
        lead={article.shortDescription || undefined}
        image={article.featuredImage}
      >
        <div className="page-hero-meta">
          <span>By {article.author}</span>
          {pubDate && <span>Published {pubDate}</span>}
          {updDate && <span>Updated {updDate}</span>}
          {article.status !== "published" && (
            <span style={{ color: "var(--gold)" }}>{article.status} (Preview)</span>
          )}
        </div>
      </PageHero>

      <article className="content-section paper">
        <div className="article-body">
          {article.keyTakeaways.length > 0 && (
            <aside className="article-takeaways-box">
              <p className="eyebrow" style={{ marginBottom: 12 }}>
                Key Takeaways
              </p>
              <ul>
                {article.keyTakeaways.map((point, idx) => (
                  <li key={idx}>{point}</li>
                ))}
              </ul>
            </aside>
          )}

          <FormattedContent content={article.content} />

          {article.sources && (
            <div className="article-meta-note">
              <strong>Sources &amp; References:</strong>
              <p>{article.sources}</p>
            </div>
          )}

          {article.disclaimer && (
            <div className="article-meta-note disclaimer">
              <strong>Disclaimer:</strong>
              <p>{article.disclaimer}</p>
            </div>
          )}

          <div className="article-footer-nav">
            <Link href="/insights" className="text-link">
              ← Back to Journal
            </Link>
          </div>
        </div>
      </article>

      {relatedProperties.length > 0 && (
        <section className="section">
          <div className="section-heading row">
            <Reveal>
              <p className="eyebrow">Related Opportunities</p>
              <h2>
                Curated places
                <br />
                <em>to explore.</em>
              </h2>
            </Reveal>
          </div>
          <div className="property-grid">
            {relatedProperties.slice(0, 3).map((p, idx) => (
              <PropertyCard key={p.slug} property={p} index={idx} />
            ))}
          </div>
        </section>
      )}

      {relatedArticles.length > 0 && (
        <section className="content-section paper">
          <Reveal>
            <p className="eyebrow">Continue Reading</p>
            <h2>
              Related <em>Articles.</em>
            </h2>
          </Reveal>
          <div className="insights-cms-grid">
            {relatedArticles.map((rel) => (
              <Link key={rel.slug} href={`/insights/${rel.slug}`} className="insights-cms-card">
                <div className="insights-cms-img">
                  <img src={rel.featuredImage} alt={rel.imageAlt || rel.title} />
                </div>
                <div className="insights-cms-body">
                  <p className="eyebrow" style={{ marginBottom: 8 }}>
                    {rel.category}
                  </p>
                  <h3>{rel.title}</h3>
                  {rel.shortDescription && <p>{rel.shortDescription}</p>}
                  <span className="text-link">
                    Read article <b>↗</b>
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <CTA
        title={
          <>
            Have a question
            <br />
            <em>about this market?</em>
          </>
        }
      />
    </>
  );
}
