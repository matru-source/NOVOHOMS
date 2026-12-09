"use client";

import { FormEvent, useMemo, useRef, useState } from "react";
import type { ArticleStatus, ManagedArticle } from "@/lib/article-store";
import type { ManagedOpportunity } from "@/lib/opportunity-store";

type ArticleDraft = Omit<ManagedArticle, "id" | "createdAt" | "updatedAt"> & {
  id?: number;
};

function toLocalDatetimeInput(iso?: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const emptyArticleDraft = (): ArticleDraft => ({
  title: "",
  slug: "",
  category: "Market Intelligence",
  shortDescription: "",
  featuredImage: "/why-price.webp",
  imageAlt: "",
  author: "NOVOHOMS Advisory",
  publishedAt: toLocalDatetimeInput(new Date().toISOString()),
  content: "",
  keyTakeaways: [],
  relatedArticles: [],
  relatedProperties: [],
  seoTitle: "",
  seoDescription: "",
  sources: "",
  disclaimer: "",
  featured: false,
  status: "draft",
});

interface Props {
  articles: ManagedArticle[];
  opportunities: ManagedOpportunity[];
  uploadFile: (file: File) => Promise<string>;
  onRefresh: () => Promise<void>;
  onNotice: (notice: { type: "success" | "error"; text: string } | null) => void;
}

export function ArticlesManager({
  articles,
  opportunities,
  uploadFile,
  onRefresh,
  onNotice,
}: Props) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | ArticleStatus>("all");
  const [draft, setDraft] = useState<ArticleDraft | null>(null);
  const [takeawaysText, setTakeawaysText] = useState("");
  const [busy, setBusy] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const imgInputRef = useRef<HTMLInputElement>(null);
  const contentRef = useRef<HTMLTextAreaElement>(null);

  const filtered = useMemo(() => {
    return articles.filter((a) => {
      const matchesStatus = statusFilter === "all" || a.status === statusFilter;
      const matchesQuery = `${a.title} ${a.category} ${a.author} ${a.slug}`
        .toLowerCase()
        .includes(query.toLowerCase());
      return matchesStatus && matchesQuery;
    });
  }, [articles, query, statusFilter]);

  const openEditor = (item: ManagedArticle | ArticleDraft) => {
    setDraft({
      ...item,
      publishedAt: toLocalDatetimeInput(item.publishedAt),
    });
    setTakeawaysText((item.keyTakeaways || []).join("\n"));
    setUploadError(null);
    setSaveError(null);
  };

  const insertContentSnippet = (snippet: string) => {
    if (!draft) return;
    const el = contentRef.current;
    const current = draft.content || "";
    if (!el) {
      setDraft({ ...draft, content: `${current}${snippet}` });
      return;
    }
    const start = el.selectionStart ?? current.length;
    const end = el.selectionEnd ?? current.length;
    setDraft({ ...draft, content: `${current.slice(0, start)}${snippet}${current.slice(end)}` });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !draft) return;
    setUploadingImg(true);
    setUploadError(null);
    try {
      const url = await uploadFile(file);
      setDraft((prev) => (prev ? { ...prev, featuredImage: url } : null));
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Image upload failed.");
    } finally {
      setUploadingImg(false);
      e.target.value = "";
    }
  };

  const toggleSlugInList = (field: "relatedArticles" | "relatedProperties", slug: string) => {
    if (!draft) return;
    const current = draft[field] || [];
    const next = current.includes(slug)
      ? current.filter((s) => s !== slug)
      : [...current, slug];
    setDraft({ ...draft, [field]: next });
  };

  const saveArticle = async (e: FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    setBusy(true);
    setSaveError(null);
    onNotice(null);
    try {
      const payload = {
        ...draft,
        publishedAt: draft.publishedAt ? new Date(draft.publishedAt).toISOString() : null,
        keyTakeaways: takeawaysText
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean),
      };
      const endpoint = draft.id ? `/api/admin/articles/${draft.id}` : "/api/admin/articles";
      const res = await fetch(endpoint, {
        method: draft.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Unable to save article.");
      await onRefresh();
      setDraft(null);
      onNotice({ type: "success", text: draft.id ? "Article updated." : "Article created." });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unable to save article.";
      setSaveError(msg);
      onNotice({ type: "error", text: msg });
    } finally {
      setBusy(false);
    }
  };

  const deleteArticleItem = async (item: ManagedArticle) => {
    if (!window.confirm(`Delete article “${item.title}”? You can restore it from Action History.`)) {
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/articles/${item.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete article.");
      await onRefresh();
      onNotice({ type: "success", text: "Article deleted." });
    } catch (err) {
      onNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Unable to delete article.",
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <header className="admin-topbar">
        <div>
          <p>Editorial &amp; insights</p>
          <h1>Articles</h1>
        </div>
        <button className="admin-primary" onClick={() => openEditor(emptyArticleDraft())}>
          <span>＋</span> New article
        </button>
      </header>

      <div className="admin-stats">
        <article>
          <span>Total articles</span>
          <b>{articles.length.toString().padStart(2, "0")}</b>
          <small>All journal entries</small>
        </article>
        <article>
          <span>Published</span>
          <b>{articles.filter((a) => a.status === "published").length.toString().padStart(2, "0")}</b>
          <small>Live on website</small>
        </article>
        <article>
          <span>Scheduled / Draft</span>
          <b>
            {articles
              .filter((a) => a.status === "draft" || a.status === "scheduled")
              .length.toString()
              .padStart(2, "0")}
          </b>
          <small>Upcoming or in progress</small>
        </article>
        <article>
          <span>Featured</span>
          <b>{articles.filter((a) => a.featured).length.toString().padStart(2, "0")}</b>
          <small>Highlighted insights</small>
        </article>
      </div>

      <div className="admin-list-card">
        <div className="admin-list-tools">
          <div>
            <h2>Journal &amp; Perspectives</h2>
            <p>Create, schedule, and publish articles directly to /insights.</p>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {(["all", "published", "scheduled", "draft", "archived"] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  style={{
                    padding: "6px 11px",
                    fontSize: 11,
                    cursor: "pointer",
                    border: "1px solid rgba(18,53,46,.15)",
                    background: statusFilter === st ? "var(--admin-ink)" : "white",
                    color: statusFilter === st ? "white" : "var(--admin-ink)",
                    fontWeight: 600,
                    textTransform: "capitalize",
                  }}
                >
                  {st}
                </button>
              ))}
            </div>
            <label className="admin-search">
              <span>⌕</span>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search articles"
              />
            </label>
          </div>
        </div>

        <div className="admin-table-head">
          <span>Article</span>
          <span>Category</span>
          <span>Status</span>
          <span>Featured</span>
          <span>Actions</span>
        </div>

        <div className="admin-project-list">
          {filtered.map((item) => (
            <article key={item.id} className="admin-project-row">
              <div className="admin-project-name">
                <img src={item.featuredImage} alt="" />
                <div>
                  <b>{item.title}</b>
                  <small>
                    {item.author} · /insights/{item.slug}
                  </small>
                </div>
              </div>
              <span className="admin-project-status">{item.category}</span>
              <span className={`admin-visibility ${item.status === "published" ? "live" : "draft"}`}>
                <i />
                <span style={{ textTransform: "capitalize" }}>{item.status}</span>
              </span>
              <span className="admin-order">{item.featured ? "Yes" : "No"}</span>
              <div className="admin-row-actions">
                <button onClick={() => openEditor(item)}>Edit</button>
                <a
                  href={`/insights/${item.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Preview ${item.title}`}
                  title="Preview article"
                >
                  ↗
                </a>
                <button
                  className="danger"
                  onClick={() => deleteArticleItem(item)}
                  aria-label={`Delete ${item.title}`}
                >
                  ×
                </button>
              </div>
            </article>
          ))}
        </div>

        {!filtered.length && (
          <div className="admin-empty">
            <b>No articles found</b>
            <p>Click &quot;＋ New article&quot; to publish your first insight.</p>
          </div>
        )}
      </div>

      {/* ARTICLE EDITOR DRAWER */}
      {draft && (
        <div
          className="admin-drawer-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setDraft(null);
          }}
        >
          <form className="admin-drawer" onSubmit={saveArticle}>
            <header>
              <div>
                <p>{draft.id ? "Edit article" : "New article"}</p>
                <h2>{draft.id ? draft.title : "Write article"}</h2>
              </div>
              <button type="button" onClick={() => setDraft(null)} aria-label="Close editor">
                ×
              </button>
            </header>

            <div className="admin-form-scroll">
              <section>
                <h3>Article Identity</h3>
                <div className="admin-form-grid">
                  <label>
                    Article Title *
                    <input
                      value={draft.title}
                      onChange={(e) => {
                        const newTitle = e.target.value;
                        if (!draft.id) {
                          const autoSlug = newTitle
                            .toLowerCase()
                            .replace(/[^a-z0-9]+/g, "-")
                            .replace(/^-+|-+$/g, "");
                          const curAuto = draft.title
                            .toLowerCase()
                            .replace(/[^a-z0-9]+/g, "-")
                            .replace(/^-+|-+$/g, "");
                          if (!draft.slug || draft.slug === curAuto) {
                            setDraft({ ...draft, title: newTitle, slug: autoSlug });
                            return;
                          }
                        }
                        setDraft({ ...draft, title: newTitle });
                      }}
                      required
                    />
                  </label>
                  <label>
                    URL Slug *
                    <input
                      value={draft.slug}
                      onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
                      required
                    />
                  </label>
                  <label>
                    Category
                    <input
                      value={draft.category}
                      onChange={(e) => setDraft({ ...draft, category: e.target.value })}
                      placeholder="Market Intelligence, Buying Guides…"
                    />
                  </label>
                  <label>
                    Author
                    <input
                      value={draft.author}
                      onChange={(e) => setDraft({ ...draft, author: e.target.value })}
                    />
                  </label>
                  <label>
                    Status
                    <select
                      value={draft.status}
                      onChange={(e) =>
                        setDraft({ ...draft, status: e.target.value as ArticleStatus })
                      }
                    >
                      <option value="draft">Draft</option>
                      <option value="scheduled">Scheduled</option>
                      <option value="published">Published</option>
                      <option value="archived">Archived</option>
                    </select>
                  </label>
                  <label>
                    Publication Date &amp; Time
                    <input
                      type="datetime-local"
                      value={draft.publishedAt || ""}
                      onChange={(e) => setDraft({ ...draft, publishedAt: e.target.value })}
                    />
                  </label>
                </div>

                <label>
                  Short Description / Excerpt
                  <textarea
                    rows={2}
                    value={draft.shortDescription}
                    onChange={(e) => setDraft({ ...draft, shortDescription: e.target.value })}
                    placeholder="Concise summary shown on /insights cards…"
                  />
                </label>
              </section>

              <section>
                <div className="admin-section-header">
                  <h3>Featured Image &amp; Alt Text</h3>
                  {uploadError && <p className="admin-upload-error">{uploadError}</p>}
                </div>
                <input
                  ref={imgInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/avif"
                  style={{ display: "none" }}
                  onChange={handleImageUpload}
                />
                <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 14, flexWrap: "wrap" }}>
                  <button
                    type="button"
                    className="admin-upload-btn"
                    disabled={uploadingImg}
                    onClick={() => imgInputRef.current?.click()}
                  >
                    {uploadingImg ? "Uploading…" : "Upload Featured Image (max 4MB)"}
                  </button>
                  <input
                    value={draft.featuredImage}
                    onChange={(e) => setDraft({ ...draft, featuredImage: e.target.value })}
                    placeholder="/why-price.webp or https://…"
                    style={{ flex: 1, minWidth: 200 }}
                  />
                </div>
                <label>
                  Image Alt Text (Accessibility &amp; SEO)
                  <input
                    value={draft.imageAlt}
                    onChange={(e) => setDraft({ ...draft, imageAlt: e.target.value })}
                    placeholder="Describe the featured image clearly"
                  />
                </label>
              </section>

              <section>
                <h3>Main Content &amp; Key Takeaways</h3>
                <div className="admin-field-group" style={{ marginBottom: 16 }}>
                  <div className="admin-label-row">
                    <span className="admin-field-label">Main Content</span>
                    <div className="admin-rich-toolbar">
                      <button type="button" onClick={() => insertContentSnippet("\n## Subheading\n")}>
                        H2
                      </button>
                      <button type="button" onClick={() => insertContentSnippet("**bold**")}>
                        B
                      </button>
                      <button type="button" onClick={() => insertContentSnippet("\n- Point")}>
                        • List
                      </button>
                      <button type="button" onClick={() => insertContentSnippet("[Link](https://)")}>
                        Link
                      </button>
                    </div>
                  </div>
                  <textarea
                    ref={contentRef}
                    rows={8}
                    value={draft.content}
                    onChange={(e) => setDraft({ ...draft, content: e.target.value })}
                    placeholder="Write the full article content here…"
                  />
                </div>

                <label>
                  Key Takeaways <small>Optional · One bullet per line</small>
                  <textarea
                    rows={3}
                    value={takeawaysText}
                    onChange={(e) => setTakeawaysText(e.target.value)}
                    placeholder="Key insight 1&#10;Key insight 2"
                  />
                </label>
              </section>

              <section>
                <h3>Related Articles &amp; Properties</h3>
                {articles.filter((a) => a.id !== draft.id).length > 0 && (
                  <div style={{ marginBottom: 14 }}>
                    <span className="admin-field-label">Related Articles</span>
                    <div className="admin-chip-select">
                      {articles
                        .filter((a) => a.id !== draft.id)
                        .map((a) => (
                          <label key={a.slug} className="admin-chip-item">
                            <input
                              type="checkbox"
                              checked={(draft.relatedArticles || []).includes(a.slug)}
                              onChange={() => toggleSlugInList("relatedArticles", a.slug)}
                            />
                            <span>{a.title}</span>
                          </label>
                        ))}
                    </div>
                  </div>
                )}
                {opportunities.length > 0 && (
                  <div>
                    <span className="admin-field-label">Related Properties</span>
                    <div className="admin-chip-select">
                      {opportunities.map((p) => (
                        <label key={p.slug} className="admin-chip-item">
                          <input
                            type="checkbox"
                            checked={(draft.relatedProperties || []).includes(p.slug)}
                            onChange={() => toggleSlugInList("relatedProperties", p.slug)}
                          />
                          <span>{p.name}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}
              </section>

              <section>
                <h3>SEO, Sources &amp; Disclaimer</h3>
                <label>
                  SEO Title
                  <input
                    value={draft.seoTitle}
                    onChange={(e) => setDraft({ ...draft, seoTitle: e.target.value })}
                    placeholder="Custom search engine title (optional)"
                  />
                </label>
                <label>
                  Meta Description
                  <textarea
                    rows={2}
                    value={draft.seoDescription}
                    onChange={(e) => setDraft({ ...draft, seoDescription: e.target.value })}
                    placeholder="Search snippet description"
                  />
                </label>
                <label>
                  Sources
                  <textarea
                    rows={2}
                    value={draft.sources}
                    onChange={(e) => setDraft({ ...draft, sources: e.target.value })}
                    placeholder="Data sources or references (optional)"
                  />
                </label>
                <label>
                  Article Disclaimer
                  <textarea
                    rows={2}
                    value={draft.disclaimer}
                    onChange={(e) => setDraft({ ...draft, disclaimer: e.target.value })}
                    placeholder="Informational disclaimer (optional)"
                  />
                </label>
              </section>

              <section className="admin-switches">
                <label>
                  <input
                    type="checkbox"
                    checked={draft.featured}
                    onChange={(e) => setDraft({ ...draft, featured: e.target.checked })}
                  />
                  <span>
                    <b>Featured Article</b>
                    <small>Highlight on the Insights page</small>
                  </span>
                </label>
              </section>
            </div>

            <footer>
              {saveError && (
                <p className="admin-upload-error" style={{ marginRight: "auto" }}>
                  {saveError}
                </p>
              )}
              <button type="button" onClick={() => setDraft(null)}>
                Cancel
              </button>
              <button className="admin-primary" type="submit" disabled={busy}>
                {busy ? "Saving…" : "Save article"}
              </button>
            </footer>
          </form>
        </div>
      )}
    </>
  );
}
