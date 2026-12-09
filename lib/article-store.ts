import { neon } from "@neondatabase/serverless";
import { recordActivity } from "@/lib/history-store";

export type ArticleStatus = "draft" | "scheduled" | "published" | "archived";

export type ManagedArticle = {
  id: number;
  title: string;
  slug: string;
  category: string;
  shortDescription: string;
  featuredImage: string;
  imageAlt: string;
  author: string;
  publishedAt: string | null;
  updatedAt: string;
  content: string;
  keyTakeaways: string[];
  relatedArticles: string[];
  relatedProperties: string[];
  seoTitle: string;
  seoDescription: string;
  sources: string;
  disclaimer: string;
  featured: boolean;
  status: ArticleStatus;
  createdAt: string;
};

type ArticleRow = {
  id: number | string;
  title: string;
  slug: string;
  category: string;
  short_description: string;
  featured_image: string;
  image_alt: string;
  author: string;
  published_at: string | Date | null;
  updated_at: string | Date;
  content: string;
  key_takeaways_json: string;
  related_articles_json: string;
  related_properties_json: string;
  seo_title: string;
  seo_description: string;
  sources: string;
  disclaimer: string;
  featured: boolean;
  status: string;
  created_at: string | Date;
};

function database() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not configured.");
  return neon(url);
}

let schemaReady: Promise<void> | null = null;
function ensureArticleSchema() {
  if (!schemaReady) {
    schemaReady = (async () => {
      const sql = database();
      await sql`CREATE TABLE IF NOT EXISTS articles (
        id BIGSERIAL PRIMARY KEY,
        title TEXT NOT NULL,
        slug TEXT NOT NULL UNIQUE,
        category TEXT NOT NULL DEFAULT 'Market Intelligence',
        short_description TEXT NOT NULL DEFAULT '',
        featured_image TEXT NOT NULL DEFAULT '/why-price.webp',
        image_alt TEXT NOT NULL DEFAULT '',
        author TEXT NOT NULL DEFAULT 'NOVOHOMS Advisory',
        published_at TIMESTAMPTZ,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        content TEXT NOT NULL DEFAULT '',
        key_takeaways_json TEXT NOT NULL DEFAULT '[]',
        related_articles_json TEXT NOT NULL DEFAULT '[]',
        related_properties_json TEXT NOT NULL DEFAULT '[]',
        seo_title TEXT NOT NULL DEFAULT '',
        seo_description TEXT NOT NULL DEFAULT '',
        sources TEXT NOT NULL DEFAULT '',
        disclaimer TEXT NOT NULL DEFAULT '',
        featured BOOLEAN NOT NULL DEFAULT FALSE,
        status TEXT NOT NULL DEFAULT 'draft',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`;
      await sql`CREATE INDEX IF NOT EXISTS idx_articles_status_pub ON articles (status, featured DESC, published_at DESC)`;
    })().catch((err) => {
      schemaReady = null;
      throw err;
    });
  }
  return schemaReady;
}

const safeJsonArray = (val: string | null | undefined): string[] => {
  if (!val) return [];
  try {
    const parsed = JSON.parse(val);
    return Array.isArray(parsed) ? parsed.map((x) => String(x).trim()).filter(Boolean) : [];
  } catch {
    return [];
  }
};

const VALID_STATUSES = new Set<ArticleStatus>(["draft", "scheduled", "published", "archived"]);

const toArticle = (row: ArticleRow): ManagedArticle => ({
  id: Number(row.id),
  title: String(row.title || ""),
  slug: String(row.slug || ""),
  category: String(row.category || "Market Intelligence"),
  shortDescription: String(row.short_description || ""),
  featuredImage: String(row.featured_image || "/why-price.webp"),
  imageAlt: String(row.image_alt || ""),
  author: String(row.author || "NOVOHOMS Advisory"),
  publishedAt: row.published_at ? new Date(row.published_at).toISOString() : null,
  updatedAt: row.updated_at ? new Date(row.updated_at).toISOString() : new Date().toISOString(),
  content: String(row.content || ""),
  keyTakeaways: safeJsonArray(row.key_takeaways_json),
  relatedArticles: safeJsonArray(row.related_articles_json),
  relatedProperties: safeJsonArray(row.related_properties_json),
  seoTitle: String(row.seo_title || ""),
  seoDescription: String(row.seo_description || ""),
  sources: String(row.sources || ""),
  disclaimer: String(row.disclaimer || ""),
  featured: Boolean(row.featured),
  status: VALID_STATUSES.has(row.status as ArticleStatus) ? (row.status as ArticleStatus) : "draft",
  createdAt: row.created_at ? new Date(row.created_at).toISOString() : new Date().toISOString(),
});

export function normalizeArticle(value: Partial<ManagedArticle>) {
  const text = (key: keyof ManagedArticle, max = 4000) =>
    String(value[key] ?? "").trim().slice(0, max);

  const title = text("title", 200);
  const slug = text("slug", 140)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  if (!title || !slug) {
    throw new Error("Article title and URL slug are required.");
  }

  const featuredImage = text("featuredImage", 2000) || "/why-price.webp";
  if (!/^(https?:\/\/|\/)/i.test(featuredImage)) {
    throw new Error("Featured image must be a valid web URL or path.");
  }

  const statusRaw = String(value.status || "draft").toLowerCase() as ArticleStatus;
  const status: ArticleStatus = VALID_STATUSES.has(statusRaw) ? statusRaw : "draft";

  let publishedAt: string | null = null;
  if (value.publishedAt) {
    const parsed = new Date(value.publishedAt);
    if (!Number.isNaN(parsed.getTime())) {
      publishedAt = parsed.toISOString();
    }
  } else if (status === "published") {
    publishedAt = new Date().toISOString();
  }

  const cleanArray = (arr: unknown, maxItems = 12, maxLen = 300): string[] =>
    Array.isArray(arr)
      ? arr.slice(0, maxItems).map((item) => String(item ?? "").trim().slice(0, maxLen)).filter(Boolean)
      : [];

  return {
    title,
    slug,
    category: text("category", 100) || "Market Intelligence",
    shortDescription: text("shortDescription", 600),
    featuredImage,
    imageAlt: text("imageAlt", 240),
    author: text("author", 120) || "NOVOHOMS Advisory",
    publishedAt,
    content: text("content", 50000),
    keyTakeaways: cleanArray(value.keyTakeaways, 10, 400),
    relatedArticles: cleanArray(value.relatedArticles, 6, 140),
    relatedProperties: cleanArray(value.relatedProperties, 6, 140),
    seoTitle: text("seoTitle", 180),
    seoDescription: text("seoDescription", 360),
    sources: text("sources", 2000),
    disclaimer: text("disclaimer", 2000),
    featured: Boolean(value.featured),
    status,
  };
}

export async function ensureInitialArticles() {
  await ensureArticleSchema();
  const sql = database();
  const settings = (await sql`SELECT val FROM system_settings WHERE key = 'articles_seeded' LIMIT 1`) as {
    val: string;
  }[];
  if (settings && settings[0]?.val === "true") return;

  const [{ count }] = (await sql`SELECT COUNT(*)::int AS count FROM articles`) as { count: number }[];
  if (count === 0) {
    await sql`INSERT INTO articles (
      title, slug, category, short_description, featured_image, image_alt,
      author, published_at, content, key_takeaways_json, featured, status
    ) VALUES (
      ${"The NOVOHOMS View: Why price isn't the same as value."},
      ${"the-novohoms-view-price-isnt-the-same-as-value"},
      ${"Market Intelligence"},
      ${"A deeper look at what creates value in real estate—and why better questions lead to better decisions."},
      ${"/why-price.webp"},
      ${"Architectural perspective on real estate value vs price"},
      ${"NOVOHOMS Advisory"},
      ${"2026-09-16T09:00:00.000Z"},
      ${"Price is what appears on a brochure. Value is how a space performs over ten years of living, working, or holding.\n\nWhen evaluating properties in Bhubaneswar, focus on neighbourhood trajectory, builder track record, light and ventilation, legal clarity, and genuine end-user demand."},
      ${JSON.stringify([
        "Price reflects today's ask; value reflects long-term livability and demand.",
        "Always evaluate micro-location infrastructure and developer delivery history.",
        "Independent legal and RERA verification protects capital before booking.",
      ])},
      ${true},
      ${"published"}
    ) ON CONFLICT (slug) DO NOTHING`;
  }
  await sql`INSERT INTO system_settings (key, val) VALUES ('articles_seeded', 'true') ON CONFLICT (key) DO NOTHING`;
}

export async function listArticles(includeAll = false): Promise<ManagedArticle[]> {
  await ensureArticleSchema();
  const sql = database();
  const rows = includeAll
    ? await sql`SELECT * FROM articles ORDER BY featured DESC, COALESCE(published_at, created_at) DESC`
    : await sql`
        SELECT * FROM articles
        WHERE status = 'published'
           OR (status = 'scheduled' AND published_at IS NOT NULL AND published_at <= NOW())
        ORDER BY featured DESC, published_at DESC
      `;
  return (rows as ArticleRow[]).map(toArticle);
}

export async function getArticleBySlug(
  slug: string,
  includeAll = false
): Promise<ManagedArticle | null> {
  await ensureArticleSchema();
  const sql = database();
  const rows = includeAll
    ? await sql`SELECT * FROM articles WHERE slug = ${slug} LIMIT 1`
    : await sql`
        SELECT * FROM articles
        WHERE slug = ${slug}
          AND (status = 'published' OR (status = 'scheduled' AND published_at IS NOT NULL AND published_at <= NOW()))
        LIMIT 1
      `;
  return rows[0] ? toArticle(rows[0] as ArticleRow) : null;
}

export async function createArticle(value: Partial<ManagedArticle>, actorEmail = "Admin") {
  await ensureArticleSchema();
  const item = normalizeArticle(value);
  const sql = database();
  const rows = await sql`INSERT INTO articles (
    title, slug, category, short_description, featured_image, image_alt,
    author, published_at, content, key_takeaways_json, related_articles_json,
    related_properties_json, seo_title, seo_description, sources, disclaimer,
    featured, status
  ) VALUES (
    ${item.title}, ${item.slug}, ${item.category}, ${item.shortDescription}, ${item.featuredImage}, ${item.imageAlt},
    ${item.author}, ${item.publishedAt}, ${item.content}, ${JSON.stringify(item.keyTakeaways)}, ${JSON.stringify(item.relatedArticles)},
    ${JSON.stringify(item.relatedProperties)}, ${item.seoTitle}, ${item.seoDescription}, ${item.sources}, ${item.disclaimer},
    ${item.featured}, ${item.status}
  ) RETURNING *`;
  const created = toArticle(rows[0] as ArticleRow);
  await recordActivity({
    actionType: "ARTICLE_CREATE",
    entityType: "article",
    entityId: created.id,
    entityName: created.title,
    description: `Created article "${created.title}" (${created.status})`,
    actorEmail,
    afterState: created as unknown as Record<string, unknown>,
  });
  return created;
}

export async function updateArticle(
  id: number,
  value: Partial<ManagedArticle>,
  actorEmail = "Admin"
) {
  await ensureArticleSchema();
  const item = normalizeArticle(value);
  const sql = database();
  const existing = await sql`SELECT * FROM articles WHERE id = ${id} LIMIT 1`;
  if (!existing[0]) throw new Error("Article not found.");
  const before = toArticle(existing[0] as ArticleRow);

  const rows = await sql`UPDATE articles SET
    title = ${item.title}, slug = ${item.slug}, category = ${item.category},
    short_description = ${item.shortDescription}, featured_image = ${item.featuredImage},
    image_alt = ${item.imageAlt}, author = ${item.author}, published_at = ${item.publishedAt},
    content = ${item.content}, key_takeaways_json = ${JSON.stringify(item.keyTakeaways)},
    related_articles_json = ${JSON.stringify(item.relatedArticles)},
    related_properties_json = ${JSON.stringify(item.relatedProperties)},
    seo_title = ${item.seoTitle}, seo_description = ${item.seoDescription},
    sources = ${item.sources}, disclaimer = ${item.disclaimer},
    featured = ${item.featured}, status = ${item.status}, updated_at = NOW()
    WHERE id = ${id} RETURNING *`;
  if (!rows[0]) throw new Error("Article not found.");
  const updated = toArticle(rows[0] as ArticleRow);

  await recordActivity({
    actionType: "ARTICLE_UPDATE",
    entityType: "article",
    entityId: updated.id,
    entityName: updated.title,
    description: `Updated article "${updated.title}" (${updated.status})`,
    actorEmail,
    beforeState: before as unknown as Record<string, unknown>,
    afterState: updated as unknown as Record<string, unknown>,
  });
  return updated;
}

export async function deleteArticle(id: number, actorEmail = "Admin") {
  await ensureArticleSchema();
  const sql = database();
  const existing = await sql`SELECT * FROM articles WHERE id = ${id} LIMIT 1`;
  if (existing[0]) {
    const before = toArticle(existing[0] as ArticleRow);
    await sql`DELETE FROM articles WHERE id = ${id}`;
    await recordActivity({
      actionType: "ARTICLE_DELETE",
      entityType: "article",
      entityId: id,
      entityName: before.title,
      description: `Deleted article "${before.title}"`,
      actorEmail,
      beforeState: before as unknown as Record<string, unknown>,
    });
  } else {
    await sql`DELETE FROM articles WHERE id = ${id}`;
  }
}
