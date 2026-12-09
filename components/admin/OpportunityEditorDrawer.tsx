"use client";

import { FormEvent, useRef, useState } from "react";
import type { DetailedSections, ManagedOpportunity } from "@/lib/opportunity-store";
import { OpportunityCategoryFields } from "./OpportunityCategoryFields";

export type OpportunityDraft = Omit<ManagedOpportunity, "id" | "updatedAt"> & {
  id?: number;
  updatedAt?: string;
};

const DETAILED_SECTION_FIELDS: { key: keyof DetailedSections; label: string; placeholder: string }[] = [
  { key: "overview", label: "1. Overview", placeholder: "Project vision, positioning, and core appeal…" },
  { key: "projectHighlights", label: "2. Project Highlights", placeholder: "Key architectural or investment highlights…" },
  { key: "locationAdvantages", label: "3. Location Advantages", placeholder: "Proximity to schools, IT hubs, airport, hospitals…" },
  { key: "configurationsSizes", label: "4. Configurations & Sizes", placeholder: "Unit types, carpet/super built-up ranges…" },
  { key: "amenitiesFacilities", label: "5. Amenities & Facilities", placeholder: "Clubhouse, pool, security, EV charging, parking…" },
  { key: "pricingPaymentPlan", label: "6. Pricing & Payment Plan", placeholder: "Indicative pricing, CLP/flexi payment milestones…" },
  { key: "constructionPossession", label: "7. Construction & Possession Details", placeholder: "Current stage, expected handover timeline…" },
  { key: "developerInfo", label: "8. Developer Information", placeholder: "Developer track record and delivered projects…" },
  { key: "reraRegulatory", label: "9. RERA & Regulatory Details", placeholder: "ORERA registration number, sanctioned plan notes…" },
  { key: "enquiryNote", label: "10. Enquire About This Property", placeholder: "Custom call-to-action or site-visit instructions…" },
];

interface Props {
  draft: OpportunityDraft;
  setDraft: React.Dispatch<React.SetStateAction<OpportunityDraft | null>>;
  galleryItems: { label: string; image: string }[];
  setGalleryItems: React.Dispatch<React.SetStateAction<{ label: string; image: string }[]>>;
  galleryText: string;
  setGalleryText: React.Dispatch<React.SetStateAction<string>>;
  highlightsText: string;
  setHighlightsText: React.Dispatch<React.SetStateAction<string>>;
  busy: boolean;
  saveError?: string | null;
  uploadFile: (file: File) => Promise<string>;
  onSave: (e: FormEvent) => Promise<void>;
  onClose: () => void;
}

export function OpportunityEditorDrawer({
  draft,
  setDraft,
  galleryItems,
  setGalleryItems,
  setGalleryText,
  highlightsText,
  setHighlightsText,
  busy,
  saveError,
  uploadFile,
  onSave,
  onClose,
}: Props) {
  const [uploadingPrimary, setUploadingPrimary] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [uploadingBrochure, setUploadingBrochure] = useState(false);
  const [uploadingFloorPlan, setUploadingFloorPlan] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [manualUrlMode, setManualUrlMode] = useState(false);
  const [dragOverPrimary, setDragOverPrimary] = useState(false);
  const [showOptionalSections, setShowOptionalSections] = useState(false);

  const primaryInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const brochureInputRef = useRef<HTMLInputElement>(null);
  const floorPlanInputRef = useRef<HTMLInputElement>(null);
  const richContentRef = useRef<HTMLTextAreaElement>(null);

  const shortWords = (draft.shortDescription || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  const insertFormatting = (snippet: string) => {
    const el = richContentRef.current;
    const current = draft.detailedSections?.richContent || "";
    if (!el) {
      setDraft((prev) =>
        prev
          ? {
              ...prev,
              detailedSections: { ...prev.detailedSections, richContent: `${current}${snippet}` },
            }
          : null
      );
      return;
    }
    const start = el.selectionStart ?? current.length;
    const end = el.selectionEnd ?? current.length;
    const next = `${current.slice(0, start)}${snippet}${current.slice(end)}`;
    setDraft((prev) =>
      prev
        ? {
            ...prev,
            detailedSections: { ...prev.detailedSections, richContent: next },
          }
        : null
    );
  };

  const handlePrimaryFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPrimary(true);
    setUploadError(null);
    try {
      const url = await uploadFile(file);
      setDraft((prev) => (prev ? { ...prev, image: url } : null));
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploadingPrimary(false);
      e.target.value = "";
    }
  };

  const handlePdfUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    field: "brochureUrl" | "floorPlanUrl",
    setLoading: (val: boolean) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true);
    setUploadError(null);
    try {
      const url = await uploadFile(file);
      setDraft((prev) => (prev ? { ...prev, [field]: url } : null));
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "PDF upload failed.");
    } finally {
      setLoading(false);
      e.target.value = "";
    }
  };

  const handleGalleryFilesChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploadingGallery(true);
    setUploadError(null);
    try {
      const uploaded: { label: string; image: string }[] = [];
      for (const file of files) {
        const url = await uploadFile(file);
        const rawName = file.name.replace(/\.[^/.]+$/, "").replace(/[-_]+/g, " ").trim();
        const label = rawName ? rawName.charAt(0).toUpperCase() + rawName.slice(1) : "Gallery Image";
        uploaded.push({ label, image: url });
      }
      setGalleryItems((prev) => {
        const next = [...prev, ...uploaded];
        setGalleryText(next.map((g) => `${g.label} | ${g.image}`).join("\n"));
        return next;
      });
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Failed to upload gallery images.");
    } finally {
      setUploadingGallery(false);
      e.target.value = "";
    }
  };

  const updateGalleryLabel = (index: number, newLabel: string) => {
    setGalleryItems((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], label: newLabel };
      setGalleryText(next.map((g) => `${g.label} | ${g.image}`).join("\n"));
      return next;
    });
  };

  const removeGalleryItem = (index: number) => {
    setGalleryItems((prev) => {
      const next = prev.filter((_, i) => i !== index);
      setGalleryText(next.map((g) => `${g.label} | ${g.image}`).join("\n"));
      return next;
    });
  };

  const moveGalleryItem = (index: number, direction: -1 | 1) => {
    setGalleryItems((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      const temp = next[index];
      next[index] = next[target];
      next[target] = temp;
      setGalleryText(next.map((g) => `${g.label} | ${g.image}`).join("\n"));
      return next;
    });
  };

  return (
    <div
      className="admin-drawer-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <form className="admin-drawer" onSubmit={onSave}>
        <header>
          <div>
            <p>{draft.id ? "Edit opportunity" : "New opportunity"}</p>
            <h2>{draft.id ? draft.name : "Create project"}</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close editor">
            ×
          </button>
        </header>

        <div className="admin-form-scroll">
          {/* 1. COMMON PROJECT IDENTITY */}
          <section>
            <h3>Project identity &amp; common fields</h3>
            <div className="admin-form-grid">
              <label>
                Listing / Opportunity Title *
                <input
                  value={draft.name}
                  onChange={(e) => {
                    const newName = e.target.value;
                    if (!draft.id) {
                      const autoSlug = newName
                        .toLowerCase()
                        .replace(/[^a-z0-9]+/g, "-")
                        .replace(/^-+|-+$/g, "");
                      const currentAuto = draft.name
                        .toLowerCase()
                        .replace(/[^a-z0-9]+/g, "-")
                        .replace(/^-+|-+$/g, "");
                      if (!draft.slug || draft.slug === currentAuto) {
                        setDraft({ ...draft, name: newName, slug: autoSlug });
                        return;
                      }
                    }
                    setDraft({ ...draft, name: newName });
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
                  placeholder="project-name"
                />
              </label>
              <label>
                Category *
                <select
                  value={draft.category}
                  onChange={(e) => setDraft({ ...draft, category: e.target.value })}
                >
                  <option value="Residential">Residential</option>
                  <option value="Commercial">Commercial</option>
                  <option value="Land & plots">Land &amp; plots</option>
                  <option value="Investment">Investment</option>
                </select>
              </label>
              <label>
                Location (Locality, City) *
                <input
                  value={draft.location}
                  onChange={(e) => setDraft({ ...draft, location: e.target.value })}
                  required
                  placeholder="e.g. Patia, Bhubaneswar"
                />
              </label>
              <label>
                Project Name
                <input
                  value={draft.projectName || ""}
                  onChange={(e) => setDraft({ ...draft, projectName: e.target.value })}
                  placeholder="Official project or building name"
                />
              </label>
              <label>
                Developer / Owner
                <input
                  value={draft.developerOwner || ""}
                  onChange={(e) => setDraft({ ...draft, developerOwner: e.target.value })}
                  placeholder="Developer or landowner name"
                />
              </label>
              <label>
                Price / Price Label
                <input
                  value={draft.priceLabel || ""}
                  onChange={(e) => setDraft({ ...draft, priceLabel: e.target.value })}
                  placeholder="e.g. ₹ 2.4 Cr onwards or Price on Request"
                />
              </label>
              <label>
                Availability Status
                <input
                  value={draft.status}
                  onChange={(e) => setDraft({ ...draft, status: e.target.value })}
                  placeholder="e.g. Available / Under construction / Ready"
                />
              </label>
              <label>
                Eyebrow Text
                <input
                  value={draft.eyebrow}
                  onChange={(e) => setDraft({ ...draft, eyebrow: e.target.value })}
                />
              </label>
              <label>
                Configuration / Size Summary
                <input
                  value={draft.config}
                  onChange={(e) => setDraft({ ...draft, config: e.target.value })}
                  placeholder="e.g. 3 & 4 BHK or 4,500 sq. ft."
                />
              </label>
              <label>
                Tagline
                <input
                  value={draft.tagline}
                  onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
                  placeholder="Short editorial subtitle"
                />
              </label>
              <label>
                Display Order
                <input
                  type="number"
                  value={draft.sortOrder}
                  onChange={(e) => setDraft({ ...draft, sortOrder: Number(e.target.value) })}
                />
              </label>
            </div>
          </section>

          {/* 2. DYNAMIC CATEGORY-SPECIFIC FIELDS */}
          <OpportunityCategoryFields
            category={draft.category}
            details={draft.categoryDetails || {}}
            onChange={(next) => setDraft({ ...draft, categoryDetails: next })}
          />

          {/* 3. SHORT & DETAILED DESCRIPTION */}
          <section>
            <h3>A. Short Description &amp; B. Detailed Description</h3>
            <label>
              Short Description (Card &amp; Top of Page){" "}
              <small>
                Recommended: 20–40 words · Current:{" "}
                <strong style={{ color: shortWords >= 20 && shortWords <= 45 ? "#1b7340" : "var(--admin-gold)" }}>
                  {shortWords} words
                </strong>
              </small>
              <textarea
                rows={3}
                value={draft.shortDescription || ""}
                onChange={(e) => setDraft({ ...draft, shortDescription: e.target.value })}
                placeholder="Discover boutique residences at Merlot Heights, offering 3.5 and 4.5 BHK homes..."
              />
            </label>

            <label>
              Headline Summary (Hero / Legacy Intro)
              <textarea
                rows={3}
                value={draft.summary}
                onChange={(e) => setDraft({ ...draft, summary: e.target.value })}
                placeholder="Editorial overview paragraph shown at the top of the property story."
              />
            </label>

            <div className="admin-field-group" style={{ marginBottom: 16 }}>
              <div className="admin-label-row">
                <span className="admin-field-label">Detailed Description (Formatted Content)</span>
                <div className="admin-rich-toolbar">
                  <button type="button" onClick={() => insertFormatting("\n## Section Heading\n")}>
                    H2
                  </button>
                  <button type="button" onClick={() => insertFormatting("**bold text**")}>
                    B
                  </button>
                  <button type="button" onClick={() => insertFormatting("\n- Bullet point")}>
                    • List
                  </button>
                  <button type="button" onClick={() => insertFormatting("[Link text](https://)")}>
                    Link
                  </button>
                  <button type="button" onClick={() => insertFormatting("\n![Image alt](/path-or-url)\n")}>
                    Img
                  </button>
                </div>
              </div>
              <textarea
                ref={richContentRef}
                rows={6}
                value={draft.detailedSections?.richContent || ""}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    detailedSections: {
                      ...draft.detailedSections,
                      richContent: e.target.value,
                    },
                  })
                }
                placeholder="Supports headings (## Heading), **bold**, bullet lists (- item), links [text](url), and images."
              />
            </div>

            <button
              type="button"
              className="admin-link-toggle"
              onClick={() => setShowOptionalSections((prev) => !prev)}
              style={{ marginBottom: 12, display: "inline-block" }}
            >
              {showOptionalSections
                ? "▾ Hide 10 optional structured sections"
                : "▸ Show 10 optional structured sections (Overview, Highlights, Pricing, RERA…)"}
            </button>

            {showOptionalSections && (
              <div className="admin-optional-sections-grid">
                {DETAILED_SECTION_FIELDS.map((sec) => (
                  <label key={sec.key} style={{ marginBottom: 14 }}>
                    {sec.label} <small>Leave blank if not relevant</small>
                    <textarea
                      rows={2}
                      value={(draft.detailedSections?.[sec.key] as string) || ""}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          detailedSections: {
                            ...draft.detailedSections,
                            [sec.key]: e.target.value,
                          },
                        })
                      }
                      placeholder={sec.placeholder}
                    />
                  </label>
                ))}
              </div>
            )}
          </section>

          {/* 4. IMAGES & PDF BROCHURE / FLOOR PLAN */}
          <section className="admin-images-section">
            <div className="admin-section-header">
              <h3>Images, Brochure &amp; Floor Plan (PDF)</h3>
              {uploadError && <p className="admin-upload-error">{uploadError}</p>}
            </div>

            {/* PRIMARY COVER IMAGE */}
            <div className="admin-field-group">
              <div className="admin-label-row">
                <span className="admin-field-label">
                  Primary Cover Image <span className="admin-req-badge">Required</span>
                </span>
                <button
                  type="button"
                  className="admin-link-toggle"
                  onClick={() => setManualUrlMode(!manualUrlMode)}
                >
                  {manualUrlMode ? "← Switch to file upload" : "Enter URL manually"}
                </button>
              </div>

              <input
                ref={primaryInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/avif,image/gif"
                style={{ display: "none" }}
                onChange={handlePrimaryFileChange}
              />

              {manualUrlMode ? (
                <input
                  type="url"
                  value={draft.image}
                  onChange={(e) => setDraft({ ...draft, image: e.target.value })}
                  placeholder="https://… or /api/media/…"
                  className="admin-url-input"
                />
              ) : draft.image ? (
                <div className="admin-image-preview-card">
                  <img
                    src={draft.image}
                    alt="Primary Preview"
                    className="admin-image-preview-img"
                  />
                  <div className="admin-image-preview-overlay">
                    <span className="admin-image-preview-tag">
                      {draft.image.startsWith("/api/media") ? "Uploaded Image" : "Primary Image"}
                    </span>
                    <div className="admin-preview-actions">
                      <button
                        type="button"
                        className="admin-preview-btn primary"
                        disabled={uploadingPrimary}
                        onClick={() => primaryInputRef.current?.click()}
                      >
                        {uploadingPrimary ? "Uploading…" : "Replace Image"}
                      </button>
                      <button
                        type="button"
                        className="admin-preview-btn danger"
                        disabled={uploadingPrimary}
                        onClick={() => setDraft({ ...draft, image: "" })}
                      >
                        ✕ Remove
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div
                  className={`admin-image-upload-zone ${dragOverPrimary ? "is-drag-over" : ""}`}
                  onClick={() => !uploadingPrimary && primaryInputRef.current?.click()}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOverPrimary(true);
                  }}
                  onDragLeave={() => setDragOverPrimary(false)}
                  onDrop={async (e) => {
                    e.preventDefault();
                    setDragOverPrimary(false);
                    const file = e.dataTransfer.files?.[0];
                    if (!file) return;
                    setUploadingPrimary(true);
                    setUploadError(null);
                    try {
                      const url = await uploadFile(file);
                      setDraft((prev) => (prev ? { ...prev, image: url } : null));
                    } catch (err) {
                      setUploadError(err instanceof Error ? err.message : "Upload failed.");
                    } finally {
                      setUploadingPrimary(false);
                    }
                  }}
                >
                  {uploadingPrimary ? (
                    <div className="admin-upload-loader">
                      <div className="admin-spinner" />
                      <p>Uploading primary image…</p>
                    </div>
                  ) : (
                    <>
                      <b className="admin-upload-title">Click to browse or drag &amp; drop image</b>
                      <p className="admin-upload-sub">Supports PNG, JPG, WebP, AVIF up to 4MB</p>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* PDF BROCHURE & FLOOR PLAN */}
            <div className="admin-form-grid" style={{ marginTop: 22 }}>
              <div className="admin-pdf-box">
                <span className="admin-field-label">Project Brochure (PDF, max 4MB)</span>
                <input
                  ref={brochureInputRef}
                  type="file"
                  accept="application/pdf"
                  style={{ display: "none" }}
                  onChange={(e) => handlePdfUpload(e, "brochureUrl", setUploadingBrochure)}
                />
                <div className="admin-pdf-controls">
                  <button
                    type="button"
                    className="admin-upload-btn"
                    disabled={uploadingBrochure}
                    onClick={() => brochureInputRef.current?.click()}
                  >
                    {uploadingBrochure ? "Uploading…" : draft.brochureUrl ? "Replace PDF" : "Upload Brochure PDF"}
                  </button>
                  {draft.brochureUrl && (
                    <>
                      <a href={draft.brochureUrl} target="_blank" rel="noreferrer" className="admin-link-toggle">
                        View PDF ↗
                      </a>
                      <button
                        type="button"
                        className="admin-link-toggle"
                        style={{ color: "#991b1b" }}
                        onClick={() => setDraft({ ...draft, brochureUrl: "" })}
                      >
                        Remove
                      </button>
                    </>
                  )}
                </div>
                <input
                  type="text"
                  value={draft.brochureUrl || ""}
                  onChange={(e) => setDraft({ ...draft, brochureUrl: e.target.value })}
                  placeholder="Or paste brochure URL (/api/media/…)"
                  style={{ marginTop: 8, padding: "8px 10px", fontSize: 12 }}
                />
              </div>

              <div className="admin-pdf-box">
                <span className="admin-field-label">Floor Plan (PDF / Image, max 4MB)</span>
                <input
                  ref={floorPlanInputRef}
                  type="file"
                  accept="application/pdf,image/png,image/jpeg,image/webp"
                  style={{ display: "none" }}
                  onChange={(e) => handlePdfUpload(e, "floorPlanUrl", setUploadingFloorPlan)}
                />
                <div className="admin-pdf-controls">
                  <button
                    type="button"
                    className="admin-upload-btn"
                    disabled={uploadingFloorPlan}
                    onClick={() => floorPlanInputRef.current?.click()}
                  >
                    {uploadingFloorPlan ? "Uploading…" : draft.floorPlanUrl ? "Replace File" : "Upload Floor Plan"}
                  </button>
                  {draft.floorPlanUrl && (
                    <>
                      <a href={draft.floorPlanUrl} target="_blank" rel="noreferrer" className="admin-link-toggle">
                        View File ↗
                      </a>
                      <button
                        type="button"
                        className="admin-link-toggle"
                        style={{ color: "#991b1b" }}
                        onClick={() => setDraft({ ...draft, floorPlanUrl: "" })}
                      >
                        Remove
                      </button>
                    </>
                  )}
                </div>
                <input
                  type="text"
                  value={draft.floorPlanUrl || ""}
                  onChange={(e) => setDraft({ ...draft, floorPlanUrl: e.target.value })}
                  placeholder="Or paste floor plan URL"
                  style={{ marginTop: 8, padding: "8px 10px", fontSize: 12 }}
                />
              </div>
            </div>

            {/* GALLERY IMAGES */}
            <div className="admin-field-group" style={{ marginTop: 26 }}>
              <div className="admin-label-row">
                <div>
                  <span className="admin-field-label">Gallery Images</span>
                  <small className="admin-field-desc">
                    Showcase interior, exterior, architecture &amp; amenities.
                  </small>
                </div>
                <button
                  type="button"
                  className="admin-upload-btn"
                  disabled={uploadingGallery}
                  onClick={() => galleryInputRef.current?.click()}
                >
                  {uploadingGallery ? "Uploading…" : "＋ Upload Photos"}
                </button>
              </div>

              <input
                ref={galleryInputRef}
                type="file"
                multiple
                accept="image/png,image/jpeg,image/webp,image/avif,image/gif"
                style={{ display: "none" }}
                onChange={handleGalleryFilesChange}
              />

              {galleryItems.length > 0 ? (
                <div className="admin-gallery-list">
                  {galleryItems.map((item, index) => (
                    <div key={`${item.image}-${index}`} className="admin-gallery-row">
                      <img src={item.image} alt="" className="admin-gallery-thumb" />
                      <div className="admin-gallery-input-wrap">
                        <label className="admin-gallery-item-label">
                          Caption / Label
                          <input
                            type="text"
                            value={item.label}
                            placeholder="e.g. Grand Entrance, Living Room"
                            onChange={(e) => updateGalleryLabel(index, e.target.value)}
                          />
                        </label>
                      </div>
                      <div className="admin-gallery-actions">
                        <button
                          type="button"
                          title="Move Up"
                          disabled={index === 0}
                          onClick={() => moveGalleryItem(index, -1)}
                          className="admin-gallery-action-btn"
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          title="Move Down"
                          disabled={index === galleryItems.length - 1}
                          onClick={() => moveGalleryItem(index, 1)}
                          className="admin-gallery-action-btn"
                        >
                          ↓
                        </button>
                        <button
                          type="button"
                          title="Remove"
                          onClick={() => removeGalleryItem(index)}
                          className="admin-gallery-action-btn danger"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div
                  className="admin-gallery-empty-zone"
                  onClick={() => !uploadingGallery && galleryInputRef.current?.click()}
                >
                  <span>No gallery images uploaded yet. Click &quot;＋ Upload Photos&quot; to select images.</span>
                </div>
              )}
            </div>
          </section>

          {/* 5. HIGHLIGHTS */}
          <section>
            <h3>Key Highlights (Card Grid)</h3>
            <label>
              Project highlights <small>One per line: Title | Description</small>
              <textarea
                rows={4}
                value={highlightsText}
                onChange={(e) => setHighlightsText(e.target.value)}
                placeholder="Prime location | Close to everyday conveniences."
              />
            </label>
          </section>

          {/* 6. SEO METADATA */}
          <section>
            <h3>SEO Information</h3>
            <label>
              SEO Title <small>{(draft.seoTitle || "").length}/70 recommended</small>
              <input
                value={draft.seoTitle || ""}
                onChange={(e) => setDraft({ ...draft, seoTitle: e.target.value })}
                placeholder="Leave blank to auto-generate from listing title"
              />
            </label>
            <label>
              Meta Description <small>{(draft.seoDescription || "").length}/160 recommended</small>
              <textarea
                rows={2}
                value={draft.seoDescription || ""}
                onChange={(e) => setDraft({ ...draft, seoDescription: e.target.value })}
                placeholder="Concise search snippet for Google..."
              />
            </label>
          </section>

          {/* 7. INTERNAL / CONFIDENTIAL ADMIN-ONLY FIELDS */}
          <section className="admin-internal-section">
            <div className="admin-internal-banner">
              <strong>Internal &amp; Confidential (Admin Only)</strong>
              <span>Never exposed on public website pages or public APIs.</span>
            </div>
            <div className="admin-form-grid">
              <label>
                Ownership &amp; Title Checks
                <textarea
                  rows={2}
                  value={draft.internalData?.ownershipChecks || ""}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      internalData: { ...draft.internalData, ownershipChecks: e.target.value },
                    })
                  }
                  placeholder="EC status, mutation record, owner KYC notes…"
                />
              </label>
              <label>
                Commission / Fee Terms
                <textarea
                  rows={2}
                  value={draft.internalData?.commissionTerms || ""}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      internalData: { ...draft.internalData, commissionTerms: e.target.value },
                    })
                  }
                  placeholder="Brokerage %, mandate agreement details…"
                />
              </label>
            </div>
            <label>
              Internal Due-Diligence Notes &amp; Confidential Doc Links
              <textarea
                rows={3}
                value={draft.internalData?.dueDiligenceNotes || ""}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    internalData: { ...draft.internalData, dueDiligenceNotes: e.target.value },
                  })
                }
                placeholder="Internal legal observations, private Drive/doc links, seller contact notes…"
              />
            </label>
          </section>

          {/* 8. VISIBILITY & SITE VISIT SWITCHES */}
          <section className="admin-switches">
            <label>
              <input
                type="checkbox"
                checked={draft.published}
                onChange={(e) => setDraft({ ...draft, published: e.target.checked })}
              />
              <span>
                <b>Published</b>
                <small>Visible on the public website</small>
              </span>
            </label>
            <label>
              <input
                type="checkbox"
                checked={draft.featured}
                onChange={(e) => setDraft({ ...draft, featured: e.target.checked })}
              />
              <span>
                <b>Featured</b>
                <small>Prioritize this project in listings</small>
              </span>
            </label>
            <label>
              <input
                type="checkbox"
                checked={draft.siteVisitAvailable !== false}
                onChange={(e) => setDraft({ ...draft, siteVisitAvailable: e.target.checked })}
              />
              <span>
                <b>Site Visit Available</b>
                <small>Show Schedule Site Visit option</small>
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
          <button type="button" onClick={onClose}>
            Cancel
          </button>
          <button className="admin-primary" type="submit" disabled={busy}>
            {busy ? "Saving…" : "Save opportunity"}
          </button>
        </footer>
      </form>
    </div>
  );
}
