import { neon } from "@neondatabase/serverless";
import { properties, type Property } from "@/data/site";
import { recordActivity } from "@/lib/history-store";

export type DetailedSections = {
  overview?: string;
  projectHighlights?: string;
  locationAdvantages?: string;
  configurationsSizes?: string;
  amenitiesFacilities?: string;
  pricingPaymentPlan?: string;
  constructionPossession?: string;
  developerInfo?: string;
  reraRegulatory?: string;
  enquiryNote?: string;
  richContent?: string;
};

export type ResidentialDetails = {
  configuration?: string;
  bedrooms?: string;
  bathrooms?: string;
  superBuiltUpArea?: string;
  carpetArea?: string;
  builtUpArea?: string;
  furnishing?: string;
  constructionStatus?: string;
  possession?: string;
  floor?: string;
  totalFloors?: string;
  parking?: string;
  amenities?: string;
  reraRegistration?: string;
};

export type CommercialDetails = {
  propertyType?: string;
  transactionType?: string;
  areaLocation?: string;
  propertySizeSqft?: string;
  areaMeasurement?: string;
  askingPrice?: string;
  monthlyRent?: string;
  floor?: string;
  totalFloors?: string;
  furnishingStatus?: string;
  possessionStatus?: string;
  parking?: string;
  suitableUse?: string;
  leaseTerms?: string;
  regulatoryDetails?: string;
};

export type LandDetails = {
  landType?: string;
  transactionType?: string;
  totalLandArea?: string;
  areaUnit?: string;
  askingPrice?: string;
  landUse?: string;
  roadAccess?: string;
  plotDimensions?: string;
  approvals?: string;
  siteVisitAvailable?: boolean;
};

export type InvestmentDetails = {
  investmentType?: string;
  assetType?: string;
  askingPrice?: string;
  propertySize?: string;
  occupancy?: string;
  rentalIncome?: string;
  leaseDetails?: string;
  yieldBasis?: string;
  investmentRationale?: string;
  risks?: string;
};

export type CategoryDetails = {
  residential?: ResidentialDetails;
  commercial?: CommercialDetails;
  land?: LandDetails;
  investment?: InvestmentDetails;
};

export type InternalAdminData = {
  ownershipChecks?: string;
  dueDiligenceNotes?: string;
  confidentialDocuments?: string;
  commissionTerms?: string;
  internalRemarks?: string;
};

export type ManagedOpportunity = Property & {
  id: number;
  category: string;
  projectName: string;
  developerOwner: string;
  shortDescription: string;
  detailedSections: DetailedSections;
  priceLabel: string;
  brochureUrl: string;
  floorPlanUrl: string;
  siteVisitAvailable: boolean;
  seoTitle: string;
  seoDescription: string;
  categoryDetails: CategoryDetails;
  internalData: InternalAdminData;
  published: boolean;
  featured: boolean;
  sortOrder: number;
  updatedAt: string;
};

export type PublicOpportunity = Omit<ManagedOpportunity, "internalData">;

type OpportunityRow = {
  id: number;
  slug: string;
  name: string;
  eyebrow: string;
  location: string;
  tagline: string;
  summary: string;
  config: string;
  status: string;
  category: string;
  project_name?: string | null;
  developer_owner?: string | null;
  short_description?: string | null;
  detailed_sections_json?: string | null;
  price_label?: string | null;
  brochure_url?: string | null;
  floor_plan_url?: string | null;
  site_visit_available?: boolean | null;
  seo_title?: string | null;
  seo_description?: string | null;
  category_details_json?: string | null;
  internal_data_json?: string | null;
  image: string;
  gallery_json: string;
  highlights_json: string;
  published: boolean;
  featured: boolean;
  sort_order: number;
  updated_at: string;
};

function database() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not configured.");
  return neon(url);
}

let schemaReady: Promise<void> | null = null;
function ensureSchema() {
  if (!schemaReady) {
    schemaReady = (async () => {
      const sql = database();
      await sql`CREATE TABLE IF NOT EXISTS opportunities (
        id BIGSERIAL PRIMARY KEY,
        slug TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        eyebrow TEXT NOT NULL,
        location TEXT NOT NULL,
        tagline TEXT NOT NULL,
        summary TEXT NOT NULL,
        config TEXT NOT NULL,
        status TEXT NOT NULL,
        category TEXT NOT NULL DEFAULT 'Residential',
        project_name TEXT NOT NULL DEFAULT '',
        developer_owner TEXT NOT NULL DEFAULT '',
        short_description TEXT NOT NULL DEFAULT '',
        detailed_sections_json TEXT NOT NULL DEFAULT '{}',
        price_label TEXT NOT NULL DEFAULT '',
        brochure_url TEXT NOT NULL DEFAULT '',
        floor_plan_url TEXT NOT NULL DEFAULT '',
        site_visit_available BOOLEAN NOT NULL DEFAULT TRUE,
        seo_title TEXT NOT NULL DEFAULT '',
        seo_description TEXT NOT NULL DEFAULT '',
        category_details_json TEXT NOT NULL DEFAULT '{}',
        internal_data_json TEXT NOT NULL DEFAULT '{}',
        image TEXT NOT NULL,
        gallery_json TEXT NOT NULL DEFAULT '[]',
        highlights_json TEXT NOT NULL DEFAULT '[]',
        published BOOLEAN NOT NULL DEFAULT TRUE,
        featured BOOLEAN NOT NULL DEFAULT FALSE,
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`;
      // Safely migrate existing tables without losing data
      await sql`ALTER TABLE opportunities ADD COLUMN IF NOT EXISTS project_name TEXT NOT NULL DEFAULT ''`;
      await sql`ALTER TABLE opportunities ADD COLUMN IF NOT EXISTS developer_owner TEXT NOT NULL DEFAULT ''`;
      await sql`ALTER TABLE opportunities ADD COLUMN IF NOT EXISTS short_description TEXT NOT NULL DEFAULT ''`;
      await sql`ALTER TABLE opportunities ADD COLUMN IF NOT EXISTS detailed_sections_json TEXT NOT NULL DEFAULT '{}'`;
      await sql`ALTER TABLE opportunities ADD COLUMN IF NOT EXISTS price_label TEXT NOT NULL DEFAULT ''`;
      await sql`ALTER TABLE opportunities ADD COLUMN IF NOT EXISTS brochure_url TEXT NOT NULL DEFAULT ''`;
      await sql`ALTER TABLE opportunities ADD COLUMN IF NOT EXISTS floor_plan_url TEXT NOT NULL DEFAULT ''`;
      await sql`ALTER TABLE opportunities ADD COLUMN IF NOT EXISTS site_visit_available BOOLEAN NOT NULL DEFAULT TRUE`;
      await sql`ALTER TABLE opportunities ADD COLUMN IF NOT EXISTS seo_title TEXT NOT NULL DEFAULT ''`;
      await sql`ALTER TABLE opportunities ADD COLUMN IF NOT EXISTS seo_description TEXT NOT NULL DEFAULT ''`;
      await sql`ALTER TABLE opportunities ADD COLUMN IF NOT EXISTS category_details_json TEXT NOT NULL DEFAULT '{}'`;
      await sql`ALTER TABLE opportunities ADD COLUMN IF NOT EXISTS internal_data_json TEXT NOT NULL DEFAULT '{}'`;
      await sql`CREATE INDEX IF NOT EXISTS idx_opportunities_listing ON opportunities (published, featured DESC, sort_order ASC)`;
      await sql`CREATE TABLE IF NOT EXISTS system_settings (key TEXT PRIMARY KEY, val TEXT NOT NULL)`;
    })().catch((error) => {
      schemaReady = null;
      throw error;
    });
  }
  return schemaReady;
}

const safeJson = <T,>(value: string | null | undefined, fallback: T): T => {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
};

const toOpportunity = (row: OpportunityRow): ManagedOpportunity => ({
  id: Number(row.id),
  slug: row.slug,
  name: row.name,
  eyebrow: row.eyebrow,
  location: row.location,
  tagline: row.tagline,
  summary: row.summary,
  config: row.config,
  status: row.status,
  category: row.category,
  projectName: String(row.project_name || ""),
  developerOwner: String(row.developer_owner || ""),
  shortDescription: String(row.short_description || ""),
  detailedSections: safeJson<DetailedSections>(row.detailed_sections_json, {}),
  priceLabel: String(row.price_label || ""),
  brochureUrl: String(row.brochure_url || ""),
  floorPlanUrl: String(row.floor_plan_url || ""),
  siteVisitAvailable: row.site_visit_available !== false,
  seoTitle: String(row.seo_title || ""),
  seoDescription: String(row.seo_description || ""),
  categoryDetails: safeJson<CategoryDetails>(row.category_details_json, {}),
  internalData: safeJson<InternalAdminData>(row.internal_data_json, {}),
  image: row.image,
  gallery: safeJson(row.gallery_json, []),
  highlights: safeJson(row.highlights_json, []),
  published: Boolean(row.published),
  featured: Boolean(row.featured),
  sortOrder: row.sort_order,
  updatedAt: String(row.updated_at),
});

export function toPublicOpportunity(item: ManagedOpportunity): PublicOpportunity {
  const { internalData: _internal, ...publicFields } = item;
  return publicFields;
}

const sanitizeRecord = (input: unknown, maxLen = 4000): Record<string, string | boolean> => {
  if (!input || typeof input !== "object" || Array.isArray(input)) return {};
  const out: Record<string, string | boolean> = {};
  for (const [k, v] of Object.entries(input)) {
    const key = String(k).slice(0, 80);
    if (typeof v === "boolean") out[key] = v;
    else if (v !== null && v !== undefined) out[key] = String(v).trim().slice(0, maxLen);
  }
  return out;
};

export function normalizeOpportunity(value: Partial<ManagedOpportunity>) {
  const text = (key: keyof ManagedOpportunity, max = 4000) =>
    String(value[key] ?? "").trim().slice(0, max);
  const name = text("name", 160);
  const slug = text("slug", 120)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const image = text("image", 2000);
  if (!name || !slug || !text("location", 240) || !image) {
    throw new Error("Name, slug, location and primary image are required.");
  }
  if (!/^(https?:\/\/|\/)/i.test(image)) {
    throw new Error("Primary image must be a valid web URL or path.");
  }

  const brochureUrl = text("brochureUrl", 2000);
  if (brochureUrl && !/^(https?:\/\/|\/)/i.test(brochureUrl)) {
    throw new Error("Brochure URL must be a valid web URL or path.");
  }
  const floorPlanUrl = text("floorPlanUrl", 2000);
  if (floorPlanUrl && !/^(https?:\/\/|\/)/i.test(floorPlanUrl)) {
    throw new Error("Floor plan URL must be a valid web URL or path.");
  }

  const gallery = Array.isArray(value.gallery)
    ? value.gallery
        .slice(0, 12)
        .map((item) => ({
          label: String(item?.label ?? "").slice(0, 120),
          image: String(item?.image ?? "").slice(0, 2000),
        }))
        .filter((item) => item.label && /^(https?:\/\/|\/)/i.test(item.image))
    : [];

  const highlights = Array.isArray(value.highlights)
    ? value.highlights
        .slice(0, 8)
        .map((item) => ({
          title: String(item?.title ?? "").slice(0, 140),
          text: String(item?.text ?? "").slice(0, 800),
        }))
        .filter((item) => item.title && item.text)
    : [];

  const detailedSections = sanitizeRecord(value.detailedSections, 8000) as DetailedSections;
  const rawCatDetails = value.categoryDetails || {};
  const categoryDetails: CategoryDetails = {
    residential: sanitizeRecord(rawCatDetails.residential, 1500) as ResidentialDetails,
    commercial: sanitizeRecord(rawCatDetails.commercial, 1500) as CommercialDetails,
    land: sanitizeRecord(rawCatDetails.land, 1500) as LandDetails,
    investment: sanitizeRecord(rawCatDetails.investment, 2500) as InvestmentDetails,
  };
  const internalData = sanitizeRecord(value.internalData, 5000) as InternalAdminData;

  return {
    slug,
    name,
    eyebrow: text("eyebrow", 160),
    location: text("location", 240),
    tagline: text("tagline", 260),
    summary: text("summary", 4000),
    config: text("config", 160),
    status: text("status", 120),
    category: text("category", 80) || "Residential",
    projectName: text("projectName", 160),
    developerOwner: text("developerOwner", 160),
    shortDescription: text("shortDescription", 600),
    detailedSections,
    priceLabel: text("priceLabel", 140),
    brochureUrl,
    floorPlanUrl,
    siteVisitAvailable: value.siteVisitAvailable !== false,
    seoTitle: text("seoTitle", 180),
    seoDescription: text("seoDescription", 360),
    categoryDetails,
    internalData,
    image,
    gallery,
    highlights,
    published: value.published !== false,
    featured: Boolean(value.featured),
    sortOrder: Number.isFinite(Number(value.sortOrder))
      ? Math.trunc(Number(value.sortOrder))
      : 0,
  };
}

export async function ensureInitialOpportunities() {
  await ensureSchema();
  const sql = database();
  const settings = (await sql`SELECT val FROM system_settings WHERE key = 'seeded' LIMIT 1`) as {
    val: string;
  }[];
  if (settings && settings[0]?.val === "true") return;

  const [{ count }] = (await sql`SELECT COUNT(*)::int AS count FROM opportunities`) as {
    count: number;
  }[];
  if (count === 0) {
    for (const [index, item] of properties.entries()) {
      await sql`INSERT INTO opportunities (slug,name,eyebrow,location,tagline,summary,config,status,category,image,gallery_json,highlights_json,published,featured,sort_order)
        VALUES (${item.slug},${item.name},${item.eyebrow},${item.location},${item.tagline},${item.summary},${item.config},${item.status},${"Residential"},${item.image},${JSON.stringify(item.gallery)},${JSON.stringify(item.highlights)},${true},${index === 0},${index})
        ON CONFLICT (slug) DO NOTHING`;
    }
  }
  await sql`INSERT INTO system_settings (key, val) VALUES ('seeded', 'true') ON CONFLICT (key) DO NOTHING`;
}

export async function listOpportunities(includeDrafts = false) {
  await ensureSchema();
  const sql = database();
  const rows = includeDrafts
    ? await sql`SELECT * FROM opportunities ORDER BY featured DESC, sort_order ASC, updated_at DESC`
    : await sql`SELECT * FROM opportunities WHERE published = TRUE ORDER BY featured DESC, sort_order ASC, updated_at DESC`;
  return (rows as OpportunityRow[]).map(toOpportunity);
}

export async function listPublicOpportunities(): Promise<PublicOpportunity[]> {
  const items = await listOpportunities(false);
  return items.map(toPublicOpportunity);
}

export async function getOpportunityBySlug(slug: string, includeDrafts = false) {
  await ensureSchema();
  const sql = database();
  const rows = includeDrafts
    ? await sql`SELECT * FROM opportunities WHERE slug = ${slug} LIMIT 1`
    : await sql`SELECT * FROM opportunities WHERE slug = ${slug} AND published = TRUE LIMIT 1`;
  return rows[0] ? toOpportunity(rows[0] as OpportunityRow) : null;
}

export async function getPublicOpportunityBySlug(
  slug: string,
  includeDrafts = false
): Promise<PublicOpportunity | null> {
  const item = await getOpportunityBySlug(slug, includeDrafts);
  return item ? toPublicOpportunity(item) : null;
}

export async function createOpportunity(value: Partial<ManagedOpportunity>, actorEmail = "Admin") {
  await ensureSchema();
  const item = normalizeOpportunity(value);
  const sql = database();
  const rows = await sql`INSERT INTO opportunities (
      slug,name,eyebrow,location,tagline,summary,config,status,category,
      project_name,developer_owner,short_description,detailed_sections_json,
      price_label,brochure_url,floor_plan_url,site_visit_available,
      seo_title,seo_description,category_details_json,internal_data_json,
      image,gallery_json,highlights_json,published,featured,sort_order
    )
    VALUES (
      ${item.slug},${item.name},${item.eyebrow},${item.location},${item.tagline},${item.summary},${item.config},${item.status},${item.category},
      ${item.projectName},${item.developerOwner},${item.shortDescription},${JSON.stringify(item.detailedSections)},
      ${item.priceLabel},${item.brochureUrl},${item.floorPlanUrl},${item.siteVisitAvailable},
      ${item.seoTitle},${item.seoDescription},${JSON.stringify(item.categoryDetails)},${JSON.stringify(item.internalData)},
      ${item.image},${JSON.stringify(item.gallery)},${JSON.stringify(item.highlights)},${item.published},${item.featured},${item.sortOrder}
    ) RETURNING *`;
  const created = toOpportunity(rows[0] as OpportunityRow);
  await recordActivity({
    actionType: "OPPORTUNITY_CREATE",
    entityType: "opportunity",
    entityId: created.id,
    entityName: created.name,
    description: `Created new project "${created.name}" (${created.category}, ${created.location})`,
    actorEmail,
    afterState: created as unknown as Record<string, unknown>,
  });
  return created;
}

export async function updateOpportunity(
  id: number,
  value: Partial<ManagedOpportunity>,
  actorEmail = "Admin"
) {
  await ensureSchema();
  const item = normalizeOpportunity(value);
  const sql = database();
  const existingRows = await sql`SELECT * FROM opportunities WHERE id = ${id} LIMIT 1`;
  if (!existingRows[0]) throw new Error("Opportunity not found.");
  const before = toOpportunity(existingRows[0] as OpportunityRow);

  const rows = await sql`UPDATE opportunities SET
    slug=${item.slug},name=${item.name},eyebrow=${item.eyebrow},location=${item.location},
    tagline=${item.tagline},summary=${item.summary},config=${item.config},status=${item.status},category=${item.category},
    project_name=${item.projectName},developer_owner=${item.developerOwner},short_description=${item.shortDescription},
    detailed_sections_json=${JSON.stringify(item.detailedSections)},price_label=${item.priceLabel},
    brochure_url=${item.brochureUrl},floor_plan_url=${item.floorPlanUrl},site_visit_available=${item.siteVisitAvailable},
    seo_title=${item.seoTitle},seo_description=${item.seoDescription},
    category_details_json=${JSON.stringify(item.categoryDetails)},internal_data_json=${JSON.stringify(item.internalData)},
    image=${item.image},gallery_json=${JSON.stringify(item.gallery)},highlights_json=${JSON.stringify(item.highlights)},
    published=${item.published},featured=${item.featured},sort_order=${item.sortOrder},updated_at=NOW()
    WHERE id=${id} RETURNING *`;
  if (!rows[0]) throw new Error("Opportunity not found.");
  const updated = toOpportunity(rows[0] as OpportunityRow);

  const changes: string[] = [];
  if (before.name !== updated.name) changes.push(`Name: "${updated.name}"`);
  if (before.status !== updated.status) changes.push(`Status: "${updated.status}"`);
  if (before.published !== updated.published)
    changes.push(updated.published ? "Published" : "Moved to Draft");
  if (before.featured !== updated.featured)
    changes.push(updated.featured ? "Marked Featured" : "Unmarked Featured");
  if (before.image !== updated.image) changes.push("Updated cover photo");
  if (before.gallery.length !== updated.gallery.length)
    changes.push(`Gallery count: ${updated.gallery.length}`);
  if (before.location !== updated.location) changes.push(`Location: "${updated.location}"`);

  const desc =
    changes.length > 0
      ? `Updated "${updated.name}" (${changes.join(", ")})`
      : `Updated details for "${updated.name}"`;

  await recordActivity({
    actionType: "OPPORTUNITY_UPDATE",
    entityType: "opportunity",
    entityId: updated.id,
    entityName: updated.name,
    description: desc,
    actorEmail,
    beforeState: before as unknown as Record<string, unknown>,
    afterState: updated as unknown as Record<string, unknown>,
  });

  return updated;
}

export async function deleteOpportunity(id: number, actorEmail = "Admin") {
  await ensureSchema();
  const sql = database();
  const existingRows = await sql`SELECT * FROM opportunities WHERE id = ${id} LIMIT 1`;
  if (existingRows[0]) {
    const before = toOpportunity(existingRows[0] as OpportunityRow);
    await sql`DELETE FROM opportunities WHERE id = ${id}`;
    await recordActivity({
      actionType: "OPPORTUNITY_DELETE",
      entityType: "opportunity",
      entityId: id,
      entityName: before.name,
      description: `Deleted project "${before.name}" (${before.location})`,
      actorEmail,
      beforeState: before as unknown as Record<string, unknown>,
    });
  } else {
    await sql`DELETE FROM opportunities WHERE id = ${id}`;
  }
}
