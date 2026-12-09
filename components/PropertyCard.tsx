import Link from "next/link";
import { Property, whatsapp } from "@/data/site";
import type { PublicOpportunity } from "@/lib/opportunity-store";
import { WhatsAppIcon } from "./SiteShell";

type CardProperty = Property | PublicOpportunity;

function resolvePrice(p: CardProperty): string {
  if ("priceLabel" in p && p.priceLabel) return p.priceLabel;
  if ("categoryDetails" in p && p.categoryDetails) {
    const cd = p.categoryDetails;
    if (cd.commercial?.askingPrice) return cd.commercial.askingPrice;
    if (cd.commercial?.monthlyRent) return `${cd.commercial.monthlyRent} / mo`;
    if (cd.land?.askingPrice) return cd.land.askingPrice;
    if (cd.investment?.askingPrice) return cd.investment.askingPrice;
  }
  return "Price on Request";
}

function resolveConfigOrArea(p: CardProperty): string {
  if (p.config) return p.config;
  if ("categoryDetails" in p && p.categoryDetails) {
    const cd = p.categoryDetails;
    if (cd.residential?.superBuiltUpArea) return cd.residential.superBuiltUpArea;
    if (cd.commercial?.propertySizeSqft) return cd.commercial.propertySizeSqft;
    if (cd.land?.totalLandArea) return `${cd.land.totalLandArea} ${cd.land.areaUnit || ""}`.trim();
    if (cd.investment?.propertySize) return cd.investment.propertySize;
  }
  return "";
}

export function PropertyCard({ property, index = 0 }: { property: CardProperty; index?: number }) {
  const message = `https://wa.me/919777958275?text=${encodeURIComponent(
    `Hi NOVOHOMS, I'm interested in ${property.name} and would like to know more.`
  )}`;

  const category = "category" in property && property.category ? property.category : "Residential";
  const priceText = resolvePrice(property);
  const configText = resolveConfigOrArea(property);
  const shortDesc =
    "shortDescription" in property && property.shortDescription ? property.shortDescription : "";

  return (
    <article className="property-card">
      <Link
        href={`/properties/${property.slug}`}
        className="property-image"
        aria-label={`View details for ${property.name}`}
      >
        <img src={property.image} alt={`${property.name} in ${property.location}`} />
        <span className="property-number">0{index + 1}</span>
        <span className="property-status">{property.status}</span>
      </Link>
      <div className="property-copy">
        <div className="property-meta-row">
          <p className="eyebrow" style={{ marginBottom: 0 }}>
            {category}
          </p>
          <span className="property-price-tag">{priceText}</span>
        </div>
        <h3>
          <Link href={`/properties/${property.slug}`}>{property.name}</Link>
        </h3>
        <p>
          {configText ? (
            <>
              {configText} <span>·</span> {property.location}
            </>
          ) : (
            property.location
          )}
        </p>
        {shortDesc && <p className="property-short-desc">{shortDesc}</p>}
        <div className="property-actions">
          <Link href={`/properties/${property.slug}`} className="text-link">
            View details <b>↗</b>
          </Link>
          <a
            href={message || whatsapp}
            target="_blank"
            rel="noreferrer"
            className="whatsapp-link"
            style={{ display: "flex", alignItems: "center", gap: 6 }}
          >
            <b style={{ display: "grid", placeItems: "center" }}>
              <WhatsAppIcon size={12} />
            </b>
            Enquire now
          </a>
        </div>
      </div>
    </article>
  );
}
