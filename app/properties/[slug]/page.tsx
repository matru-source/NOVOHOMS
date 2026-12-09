import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EnquiryForm, PageHero } from "@/components/InnerPage";
import { Reveal } from "@/components/Reveal";
import { ButtonLink } from "@/components/SiteShell";
import { FormattedContent } from "@/components/FormattedContent";
import { PropertyLeadGate } from "@/components/PropertyLeadGate";
import { properties } from "@/data/site";
import {
  ensureInitialOpportunities,
  getPublicOpportunityBySlug,
  type DetailedSections,
  type PublicOpportunity,
} from "@/lib/opportunity-store";
import { getAdminSession } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

async function findProperty(slug: string, includeDrafts = false) {
  try {
    await ensureInitialOpportunities();
    return await getPublicOpportunityBySlug(slug, includeDrafts);
  } catch {
    return properties.find((x) => x.slug === slug) ?? null;
  }
}

const SECTION_LABELS: { key: keyof DetailedSections; title: string }[] = [
  { key: "overview", title: "Overview" },
  { key: "projectHighlights", title: "Project Highlights" },
  { key: "locationAdvantages", title: "Location Advantages" },
  { key: "configurationsSizes", title: "Configurations & Sizes" },
  { key: "amenitiesFacilities", title: "Amenities & Facilities" },
  { key: "pricingPaymentPlan", title: "Pricing & Payment Plan" },
  { key: "constructionPossession", title: "Construction & Possession" },
  { key: "developerInfo", title: "Developer Information" },
  { key: "reraRegulatory", title: "RERA & Regulatory Details" },
  { key: "enquiryNote", title: "Enquire About This Property" },
];

function buildSpecRows(p: PublicOpportunity): { label: string; value: string }[] {
  const rows: { label: string; value: string }[] = [];
  const add = (label: string, val?: string | boolean | null) => {
    if (typeof val === "boolean") {
      rows.push({ label, value: val ? "Yes" : "No" });
    } else if (val && String(val).trim()) {
      rows.push({ label, value: String(val).trim() });
    }
  };

  add("Category", p.category);
  add("Developer / Owner", p.developerOwner);
  add("Price", p.priceLabel || "Price on Request");

  const cd = p.categoryDetails || {};
  if (p.category === "Residential" && cd.residential) {
    const r = cd.residential;
    add("Configuration", r.configuration);
    add("Bedrooms", r.bedrooms);
    add("Bathrooms", r.bathrooms);
    add("Super Built-up Area", r.superBuiltUpArea);
    add("Built-up Area", r.builtUpArea);
    add("Carpet Area", r.carpetArea);
    add("Furnishing", r.furnishing);
    add("Construction Status", r.constructionStatus);
    add("Possession", r.possession);
    add("Floor", r.floor);
    add("Parking", r.parking);
    add("RERA Registration", r.reraRegistration);
    add("Amenities", r.amenities);
  } else if (p.category === "Commercial" && cd.commercial) {
    const c = cd.commercial;
    add("Property Type", c.propertyType);
    add("Transaction", c.transactionType);
    add("Property Size", c.propertySizeSqft);
    add("Area Measurement", c.areaMeasurement);
    add("Asking Price", c.askingPrice);
    add("Monthly Rent", c.monthlyRent);
    add("Floor", c.floor);
    add("Total Floors", c.totalFloors);
    add("Furnishing", c.furnishingStatus);
    add("Possession", c.possessionStatus);
    add("Parking", c.parking);
    add("Suitable Use", c.suitableUse);
    add("Lease Terms", c.leaseTerms);
    add("Regulatory Details", c.regulatoryDetails);
  } else if (p.category === "Land & plots" && cd.land) {
    const l = cd.land;
    add("Land Type", l.landType);
    add("Transaction", l.transactionType);
    add("Total Land Area", l.totalLandArea ? `${l.totalLandArea} ${l.areaUnit || ""}`.trim() : "");
    add("Asking Price", l.askingPrice);
    add("Land Use", l.landUse);
    add("Plot Dimensions", l.plotDimensions);
    add("Road Access", l.roadAccess);
    add("Approvals", l.approvals);
  } else if (p.category === "Investment" && cd.investment) {
    const inv = cd.investment;
    add("Investment Type", inv.investmentType);
    add("Asset Type", inv.assetType);
    add("Asking Price", inv.askingPrice);
    add("Property Size", inv.propertySize);
    add("Occupancy", inv.occupancy);
    add("Rental Income", inv.rentalIncome);
    add("Yield Basis", inv.yieldBasis);
    add("Lease Details", inv.leaseDetails);
    add("Investment Rationale", inv.investmentRationale);
    add("Key Risks", inv.risks);
  }

  return rows;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const session = await getAdminSession().catch(() => null);
  const p = await findProperty(slug, Boolean(session));
  if (!p) {
    return { title: "Property Not Found" };
  }

  const cms = p as Partial<PublicOpportunity>;
  const seoTitle = typeof cms.seoTitle === "string" ? cms.seoTitle : "";
  const seoDesc = typeof cms.seoDescription === "string" ? cms.seoDescription : "";
  const shortDesc = typeof cms.shortDescription === "string" ? cms.shortDescription : "";

  const title = seoTitle || `${p.name} — ${p.config || "Curated Opportunity"}`;
  const description =
    seoDesc ||
    shortDesc ||
    p.summary ||
    `${p.name} located in ${p.location}. Modern curated property presented by NOVOHOMS real estate advisory.`;
  const canonicalUrl = `https://novohoms.com/properties/${slug}`;
  const imageUrl = p.image?.startsWith("http")
    ? p.image
    : `https://novohoms.com${p.image}`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      type: "website",
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: `${p.name} — ${p.location}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}

export default async function PropertyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const session = await getAdminSession();
  const isAdmin = Boolean(session);
  const p = await findProperty(slug, isAdmin);
  if (!p) notFound();

  const isCms = "category" in p;
  const priceLabel = isCms ? (p as PublicOpportunity).priceLabel || "Price on Request" : "Price on Request";
  const shortDescription = isCms ? (p as PublicOpportunity).shortDescription : "";
  const detailedSections = isCms ? (p as PublicOpportunity).detailedSections || {} : {};
  const brochureUrl = isCms ? (p as PublicOpportunity).brochureUrl : "";
  const floorPlanUrl = isCms ? (p as PublicOpportunity).floorPlanUrl : "";
  const siteVisitAvailable = isCms ? (p as PublicOpportunity).siteVisitAvailable !== false : true;
  const specRows = isCms ? buildSpecRows(p as PublicOpportunity) : [];
  const activeOptionalSections = SECTION_LABELS.filter(
    (s) => Boolean(detailedSections[s.key] && String(detailedSections[s.key]).trim())
  );

  const wa = `https://wa.me/919777958275?text=${encodeURIComponent(
    `Hi NOVOHOMS, I'm interested in ${p.name} and would like to know more.`
  )}`;

  const propertyJsonLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: p.name,
    description: shortDescription || p.summary,
    url: `https://novohoms.com/properties/${slug}`,
    image: p.image?.startsWith("http") ? p.image : `https://novohoms.com${p.image}`,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Bhubaneswar",
      addressRegion: "Odisha",
      addressCountry: "IN",
      description: p.location,
    },
    containedInPlace: {
      "@type": "Place",
      name: p.location,
    },
    offers: {
      "@type": "Offer",
      businessFunction: "https://schema.org/SellAction",
      availability: p.status?.toLowerCase().includes("ready")
        ? "https://schema.org/InStock"
        : "https://schema.org/PreOrder",
      priceCurrency: "INR",
      seller: {
        "@type": "RealEstateAgent",
        name: "NOVOHOMS",
        url: "https://novohoms.com",
        telephone: "+919777958275",
      },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(propertyJsonLd) }}
      />
      <PageHero
        className="property-hero"
        eyebrow={p.eyebrow}
        title={
          <>
            {p.name}
            {p.tagline && (
              <>
                <br />
                <em>{p.tagline}</em>
              </>
            )}
          </>
        }
        lead={shortDescription || undefined}
        image={p.image}
      >
        <div className="page-hero-meta">
          {p.config && <span>{p.config}</span>}
          <span>{p.location}</span>
          <span>{p.status}</span>
          <span>{priceLabel}</span>
          {"published" in p && !p.published && (
            <span style={{ color: "var(--gold)", borderLeft: "1px solid var(--gold)" }}>
              Draft (Admin Preview)
            </span>
          )}
        </div>
        <div className="hero-actions" style={{ marginTop: 35 }}>
          <ButtonLink href="#enquire">Enquire now</ButtonLink>
          <ButtonLink href={wa} light>
            WhatsApp an advisor
          </ButtonLink>
        </div>
      </PageHero>

      {(brochureUrl || floorPlanUrl || siteVisitAvailable) && (
        <div className="property-gate-bar">
          <PropertyLeadGate
            propertyName={p.name}
            brochureUrl={brochureUrl}
            floorPlanUrl={floorPlanUrl}
            siteVisitAvailable={siteVisitAvailable}
          />
        </div>
      )}

      <section className="content-section paper">
        <div className="property-story">
          <Reveal>
            <p className="eyebrow">About the property</p>
            <h2>
              A closer look at
              <br />
              <em>{p.name}.</em>
            </h2>
          </Reveal>
          <Reveal delay={100}>
            <p className="summary">{p.summary || shortDescription}</p>
          </Reveal>
        </div>

        {specRows.length > 0 && (
          <div className="property-specs-grid">
            {specRows.map((row) => (
              <div key={row.label} className="property-spec-item">
                <span>{row.label}</span>
                <b>{row.value}</b>
              </div>
            ))}
          </div>
        )}

        {p.highlights?.length > 0 && (
          <div className="highlight-grid">
            {p.highlights.map((h, i) => (
              <Reveal delay={i * 70} key={h.title}>
                <article className="highlight">
                  <span>0{i + 1}</span>
                  <h3>{h.title}</h3>
                  <p>{h.text}</p>
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </section>

      {(detailedSections.richContent || activeOptionalSections.length > 0) && (
        <section className="content-section property-details-rich">
          <div className="property-details-inner">
            {detailedSections.richContent && (
              <div className="property-rich-block">
                <FormattedContent content={detailedSections.richContent} />
              </div>
            )}
            {activeOptionalSections.length > 0 && (
              <div className="property-sections-grid">
                {activeOptionalSections.map((sec, idx) => (
                  <Reveal delay={idx * 40} key={sec.key}>
                    <article className="property-detail-card">
                      <span className="property-detail-num">0{idx + 1}</span>
                      <h3>{sec.title}</h3>
                      <FormattedContent content={String(detailedSections[sec.key])} />
                    </article>
                  </Reveal>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {p.gallery?.length > 0 && (
        <>
          <section className="section-heading section">
            <Reveal>
              <p className="eyebrow">The property</p>
              <h2>
                Designed to be
                <br />
                <em>experienced.</em>
              </h2>
            </Reveal>
          </section>
          <section className="gallery">
            {p.gallery.map((g) => (
              <figure key={g.label}>
                <img src={g.image} alt={`${p.name} — ${g.label}`} />
                <figcaption>{g.label}</figcaption>
              </figure>
            ))}
          </section>
        </>
      )}

      <section className="content-section enquiry-section" id="enquire">
        <Reveal>
          <p className="eyebrow">Speak with an advisor</p>
          <h2>
            Is this the right
            <br />
            <em>move for you?</em>
          </h2>
          <p style={{ color: "rgba(255,255,255,.6)" }}>
            Get current pricing, availability, configurations and complete project information
            directly from NOVOHOMS.
          </p>
          <div style={{ marginTop: 30 }}>
            <ButtonLink href={wa} light>
              WhatsApp about this property
            </ButtonLink>
          </div>
        </Reveal>
        <Reveal delay={100}>
          <EnquiryForm propertyTitle={p.name} />
        </Reveal>
      </section>
    </>
  );
}
