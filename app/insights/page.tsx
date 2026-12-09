import type { Metadata } from "next";
import Link from "next/link";
import { CTA, PageHero } from "@/components/InnerPage";
import { Reveal } from "@/components/Reveal";
import { ensureInitialArticles, listArticles, type ManagedArticle } from "@/lib/article-store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Journal & Market Intelligence — Bhubaneswar Real Estate",
  description:
    "Perspectives, investment strategies, architectural analysis, and market intelligence on the evolving Bhubaneswar and Odisha property landscape.",
  alternates: {
    canonical: "/insights",
  },
  openGraph: {
    title: "Journal & Market Intelligence | NOVOHOMS",
    description:
      "Perspectives, investment strategies, architectural analysis, and market intelligence on the evolving Bhubaneswar and Odisha property landscape.",
    url: "https://novohoms.com/insights",
    images: [
      {
        url: "/insights-market-intelligence.webp",
        width: 1200,
        height: 630,
        alt: "NOVOHOMS Real Estate Journal & Market Intelligence",
      },
    ],
  },
};

const perspectiveGuides = [
  {
    num: "01",
    title: ["Market", "intelligence"],
    desc: "Clear, practical thinking for understanding Bhubaneswar's changing real estate landscape.",
    image: "/insights-market-intelligence.webp",
    alt: "Market intelligence - Bhubaneswar urban landscape",
    position: "right center",
  },
  {
    num: "02",
    title: ["Investment", "thinking"],
    desc: "Clear, practical thinking for understanding Bhubaneswar's changing real estate landscape.",
    image: "/insights-investment-thinking.webp",
    alt: "Investment thinking - property investment and financial growth",
    position: "70% center",
  },
  {
    num: "03",
    title: ["Location", "guides"],
    desc: "Clear, practical thinking for understanding Bhubaneswar's changing real estate landscape.",
    image: "/insights-location-guides.webp",
    alt: "Location guides - prime corridors and masterplans",
    position: "75% center",
  },
  {
    num: "04",
    title: ["Buying", "guides"],
    desc: "Clear, practical thinking for understanding Bhubaneswar's changing real estate landscape.",
    image: "/insights-buying-guides.webp",
    alt: "Buying guides - residential and commercial properties",
    position: "32% center",
  },
];

export default async function InsightsPage() {
  let cmsArticles: ManagedArticle[] = [];
  try {
    await ensureInitialArticles();
    cmsArticles = await listArticles(false);
  } catch {
    cmsArticles = [];
  }

  const flagshipCms = cmsArticles.find(
    (a) => a.slug === "the-novohoms-view-price-isnt-the-same-as-value"
  );
  const additionalArticles = cmsArticles.filter(
    (a) => a.slug !== "the-novohoms-view-price-isnt-the-same-as-value"
  );

  return (
    <>
      <PageHero
        eyebrow="Insights"
        title={
          <>
            The NOVOHOMS
            <br />
            <em>Journal.</em>
          </>
        }
        lead="Real estate perspectives, market insights and ideas for making better property decisions."
      />

      <section className="content-section">
        <Reveal>
          <p className="eyebrow">Latest · The NOVOHOMS View</p>
        </Reveal>
        <Link
          className="article-feature"
          href="/insights/the-novohoms-view-price-isnt-the-same-as-value"
        >
          <div
            className="article-feature-image"
            style={
              flagshipCms?.featuredImage
                ? { backgroundImage: `url('${flagshipCms.featuredImage}')` }
                : undefined
            }
          />
          <div>
            <span>{flagshipCms?.category || "Market insights"} · 8 min read</span>
            <h2>
              {flagshipCms?.title ? (
                flagshipCms.title
              ) : (
                <>
                  Why price isn&apos;t
                  <br />
                  the same as <em>value.</em>
                </>
              )}
            </h2>
            <p>
              {flagshipCms?.shortDescription ||
                "A deeper look at what creates value in real estate—and why it matters."}
            </p>
            <b>Read article ↗</b>
          </div>
        </Link>

        {additionalArticles.length > 0 && (
          <div className="insights-cms-grid">
            {additionalArticles.map((article, idx) => (
              <Reveal delay={idx * 60} key={article.slug}>
                <Link href={`/insights/${article.slug}`} className="insights-cms-card">
                  <div className="insights-cms-img">
                    <img
                      src={article.featuredImage}
                      alt={article.imageAlt || article.title}
                      loading="lazy"
                    />
                    {article.featured && <span className="insights-cms-badge">Featured</span>}
                  </div>
                  <div className="insights-cms-body">
                    <p className="eyebrow" style={{ marginBottom: 8 }}>
                      {article.category}
                      {article.publishedAt
                        ? ` · ${new Date(article.publishedAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}`
                        : ""}
                    </p>
                    <h3>{article.title}</h3>
                    {article.shortDescription && <p>{article.shortDescription}</p>}
                    <span className="text-link">
                      Read article <b>↗</b>
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        )}
      </section>

      <section className="content-section paper">
        <Reveal>
          <p className="eyebrow">What to expect</p>
          <h2>
            Perspectives
            <br />
            <em>worth reading.</em>
          </h2>
        </Reveal>
        <div style={{ height: 55 }} />
        <div className="insights-perspective-grid">
          {perspectiveGuides.map((item, idx) => (
            <Reveal delay={idx * 70} key={item.num}>
              <article className="perspective-card">
                {/* Background photograph extending under the curve */}
                <div className="perspective-card-img-wrap">
                  <img
                    src={item.image}
                    alt={item.alt}
                    loading="eager"
                    style={{ objectPosition: item.position }}
                    className="perspective-card-img"
                  />
                </div>

                {/* Architectural Ivory panel with curved gold divider */}
                <div className="perspective-curve-wrap" aria-hidden="true">
                  <svg
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    className="perspective-curve-svg"
                  >
                    <path
                      d="M -1,-1 L 44,-1 L 44,50 C 44,75 34,95 28.5,100 L -1,100 Z"
                      fill="#faf7f0"
                    />
                    <path
                      d="M 44,0 L 44,50 C 44,75 34,95 28.5,100"
                      fill="none"
                      stroke="#c49854"
                      strokeWidth="1.5"
                      vectorEffect="non-scaling-stroke"
                    />
                  </svg>
                </div>

                {/* Left text content panel */}
                <div className="perspective-card-content">
                  <div className="perspective-card-header">
                    <span className="perspective-card-num">{item.num}</span>
                    <span className="perspective-card-line" />
                  </div>
                  <h3 className="perspective-card-title">
                    {item.title[0]}
                    <br />
                    {item.title[1]}
                  </h3>
                  <p className="perspective-card-desc">{item.desc}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <CTA
        title={
          <>
            A property question
            <br />
            <em>right now?</em>
          </>
        }
      />
    </>
  );
}
