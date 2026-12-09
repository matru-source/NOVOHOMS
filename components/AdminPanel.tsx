"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import type { ManagedOpportunity } from "@/lib/opportunity-store";
import type { Enquiry } from "@/lib/enquiry-store";
import type { ActivityLog } from "@/lib/history-store";
import type { ManagedArticle } from "@/lib/article-store";
import { BrandMark, WhatsAppIcon } from "@/components/SiteShell";
import { ArticlesManager } from "@/components/admin/ArticlesManager";
import {
  OpportunityEditorDrawer,
  type OpportunityDraft,
} from "@/components/admin/OpportunityEditorDrawer";

type Notice = { type: "success" | "error"; text: string } | null;
type Draft = OpportunityDraft;

const emptyDraft = (): Draft => ({
  slug: "",
  name: "",
  eyebrow: "Residential · Bhubaneswar",
  location: "",
  tagline: "",
  summary: "",
  config: "",
  status: "Under construction",
  category: "Residential",
  projectName: "",
  developerOwner: "",
  shortDescription: "",
  detailedSections: {},
  priceLabel: "",
  brochureUrl: "",
  floorPlanUrl: "",
  siteVisitAvailable: true,
  seoTitle: "",
  seoDescription: "",
  categoryDetails: {},
  internalData: {},
  image: "",
  gallery: [],
  highlights: [],
  published: true,
  featured: false,
  sortOrder: 0,
});

const parseLines = (value: string, first: "label" | "title", second: "image" | "text") =>
  value
    .split("\n")
    .map((line) => {
      const [head, ...rest] = line.split("|");
      return { [first]: head?.trim() || "", [second]: rest.join("|").trim() };
    })
    .filter((item) => item[first] && item[second]);

function SearchIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}

function ExternalLinkIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 17 17 7M7 7h10v10" />
    </svg>
  );
}

function LogoutIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}

function RefreshIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
      <path d="M21 3v5h-5" />
    </svg>
  );
}

const formatWaPhone = (phone: string) => {
  const digits = phone.replace(/[^0-9]/g, "");
  if (digits.length === 10) return `91${digits}`;
  return digits.startsWith("91") ? digits : `91${digits}`;
};

export default function AdminPanel() {
  const [checking, setChecking] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [adminEmail, setAdminEmail] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);

  // Tab navigation: "opportunities" | "enquiries" | "articles" | "history"
  const [activeTab, setActiveTab] = useState<"opportunities" | "enquiries" | "articles" | "history">("opportunities");

  // Articles state
  const [articles, setArticles] = useState<ManagedArticle[]>([]);

  // History state
  const [historyLogs, setHistoryLogs] = useState<ActivityLog[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyFilter, setHistoryFilter] = useState<"ALL" | "opportunity" | "enquiry" | "article">("ALL");
  const [historySearch, setHistorySearch] = useState("");
  const [undoingId, setUndoingId] = useState<number | null>(null);

  // Opportunities state
  const [items, setItems] = useState<ManagedOpportunity[]>([]);
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [galleryItems, setGalleryItems] = useState<{ label: string; image: string }[]>([]);
  const [galleryText, setGalleryText] = useState("");
  const [highlightsText, setHighlightsText] = useState("");
  const [drawerSaveError, setDrawerSaveError] = useState<string | null>(null);

  // Enquiries state
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [enquiryQuery, setEnquiryQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [consentFilter, setConsentFilter] = useState<"All" | "Opted In" | "Enquiry Only">("All");
  const [selectedEnquiry, setSelectedEnquiry] = useState<Enquiry | null>(null);

  const loadOpportunities = async () => {
    try {
      const response = await fetch("/api/admin/opportunities", { cache: "no-store" });
      if (response.status === 401) {
        setAuthenticated(false);
        return;
      }
      const data = (await response.json()) as { error?: string; opportunities?: ManagedOpportunity[] };
      if (!response.ok) throw new Error(data.error || "Unable to load opportunities.");
      setItems(data.opportunities || []);
    } catch (err) {
      console.error(err);
    }
  };

  const loadEnquiries = async () => {
    try {
      const response = await fetch("/api/admin/enquiries", { cache: "no-store" });
      if (response.status === 401) {
        setAuthenticated(false);
        return;
      }
      const data = (await response.json()) as { error?: string; enquiries?: Enquiry[] };
      if (response.ok) {
        setEnquiries(data.enquiries || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const loadArticles = async () => {
    try {
      const response = await fetch("/api/admin/articles", { cache: "no-store" });
      if (response.status === 401) {
        setAuthenticated(false);
        return;
      }
      const data = (await response.json()) as { articles?: ManagedArticle[] };
      if (response.ok) {
        setArticles(data.articles || []);
      }
    } catch (err) {
      console.error("Failed to load articles:", err);
    }
  };

  const loadHistory = async () => {
    setHistoryLoading(true);
    try {
      const response = await fetch("/api/admin/history", { cache: "no-store" });
      if (response.ok) {
        const data = (await response.json()) as { history?: ActivityLog[] };
        setHistoryLogs(data.history || []);
      }
    } catch (err) {
      console.error("Failed to load history:", err);
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleUndo = async (log: ActivityLog) => {
    if (!window.confirm(`Undo this action?\n\n"${log.description}"\n\nThis will restore previous data.`)) {
      return;
    }
    setUndoingId(log.id);
    try {
      const res = await fetch(`/api/admin/history/${log.id}/undo`, {
        method: "POST",
      });
      const data = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) throw new Error(data.error || "Failed to undo action.");
      setNotice({ type: "success", text: data.message || "Action reverted successfully." });
      await loadAll();
    } catch (err) {
      setNotice({ type: "error", text: err instanceof Error ? err.message : "Failed to undo action." });
    } finally {
      setUndoingId(null);
    }
  };

  const loadAll = async () => {
    await Promise.all([loadOpportunities(), loadEnquiries(), loadArticles(), loadHistory()]);
  };

  useEffect(() => {
    fetch("/api/admin/session", { cache: "no-store" })
      .then(async (response) => {
        if (response.ok) {
          const data = (await response.json()) as { email?: string };
          setAuthenticated(true);
          if (data.email) setAdminEmail(data.email);
          await loadAll();
        }
      })
      .catch(() => undefined)
      .finally(() => setChecking(false));
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (selectedEnquiry) setSelectedEnquiry(null);
        else if (draft) setDraft(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedEnquiry, draft]);

  // Filtered Opportunities
  const filtered = useMemo(
    () =>
      items.filter((item) =>
        `${item.name} ${item.projectName || ""} ${item.developerOwner || ""} ${item.location} ${item.category} ${item.status}`
          .toLowerCase()
          .includes(query.toLowerCase())
      ),
    [items, query]
  );
  const publishedCount = items.filter((item) => item.published).length;
  const featuredCount = items.filter((item) => item.featured).length;

  // Filtered Enquiries
  const filteredEnquiries = useMemo(
    () =>
      enquiries.filter((e) => {
        const matchesQuery =
          `${e.name} ${e.phone} ${e.email} ${e.category} ${e.message} ${e.sourcePage}`
            .toLowerCase()
            .includes(enquiryQuery.toLowerCase());
        const matchesStatus = statusFilter === "All" || e.status === statusFilter;
        const matchesConsent =
          consentFilter === "All" ||
          (consentFilter === "Opted In" && e.marketingConsent) ||
          (consentFilter === "Enquiry Only" && !e.marketingConsent);
        return matchesQuery && matchesStatus && matchesConsent;
      }),
    [enquiries, enquiryQuery, statusFilter, consentFilter]
  );
  const newEnquiriesCount = enquiries.filter((e) => e.status === "New").length;

  const filteredHistory = useMemo(() => {
    return historyLogs.filter((item) => {
      const matchesType =
        historyFilter === "ALL" || item.entityType === historyFilter;
      const matchesSearch =
        `${item.entityName} ${item.description} ${item.actorEmail} ${item.actionType}`
          .toLowerCase()
          .includes(historySearch.toLowerCase());
      return matchesType && matchesSearch;
    });
  }, [historyLogs, historyFilter, historySearch]);

  const formatTimeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "Just now";
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days}d ago`;
    return new Date(dateStr).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  };

  const renderActionBadge = (type: ActivityLog["actionType"]) => {
    switch (type) {
      case "OPPORTUNITY_CREATE":
        return <span className="admin-hist-badge created">Project Created</span>;
      case "OPPORTUNITY_UPDATE":
        return <span className="admin-hist-badge updated">Project Updated</span>;
      case "OPPORTUNITY_DELETE":
        return <span className="admin-hist-badge deleted">Project Deleted</span>;
      case "ENQUIRY_STATUS_UPDATE":
        return <span className="admin-hist-badge status">Status Changed</span>;
      case "ENQUIRY_DELETE":
        return <span className="admin-hist-badge deleted">Enquiry Deleted</span>;
      case "ARTICLE_CREATE":
        return <span className="admin-hist-badge created">Article Created</span>;
      case "ARTICLE_UPDATE":
        return <span className="admin-hist-badge updated">Article Updated</span>;
      case "ARTICLE_DELETE":
        return <span className="admin-hist-badge deleted">Article Deleted</span>;
      case "UNDO":
        return <span className="admin-hist-badge undo">Reverted (Undo)</span>;
      default:
        return <span className="admin-hist-badge">{type}</span>;
    }
  };

  const login = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setNotice(null);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || "Unable to sign in.");
      setAuthenticated(true);
      setAdminEmail(email.trim().toLowerCase());
      setPassword("");
      await loadAll();
    } catch (error) {
      setNotice({ type: "error", text: error instanceof Error ? error.message : "Unable to sign in." });
    } finally {
      setBusy(false);
    }
  };

  const logout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthenticated(false);
    setAdminEmail("");
    setItems([]);
    setEnquiries([]);
    setDraft(null);
    setNotice(null);
  };

  const openDraft = (item: ManagedOpportunity | Draft) => {
    setDraft({ ...item });
    const gList = item.gallery ? [...item.gallery] : [];
    setGalleryItems(gList);
    setGalleryText(gList.map((g) => `${g.label} | ${g.image}`).join("\n"));
    setHighlightsText(item.highlights ? item.highlights.map((h) => `${h.title} | ${h.text}`).join("\n") : "");
    setDrawerSaveError(null);
  };

  const uploadFile = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch("/api/admin/upload", {
      method: "POST",
      body: formData,
    });
    const data = (await res.json()) as { error?: string; url?: string };
    if (!res.ok || !data.url) {
      throw new Error(data.error || "Failed to upload file.");
    }
    return data.url;
  };

  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (!draft) return;
    if (!draft.image) {
      const msg = "Please upload or provide a primary cover image.";
      setDrawerSaveError(msg);
      setNotice({ type: "error", text: msg });
      return;
    }
    setBusy(true);
    setDrawerSaveError(null);
    setNotice(null);
    try {
      const parsedDraft = {
        ...draft,
        gallery: galleryItems.length > 0 ? galleryItems : (parseLines(galleryText, "label", "image") as ManagedOpportunity["gallery"]),
        highlights: parseLines(highlightsText, "title", "text") as ManagedOpportunity["highlights"],
      };
      const endpoint = draft.id ? `/api/admin/opportunities/${draft.id}` : "/api/admin/opportunities";
      const response = await fetch(endpoint, {
        method: draft.id ? "PUT" : "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(parsedDraft),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || "Unable to save opportunity.");
      await loadOpportunities();
      setDraft(null);
      setNotice({
        type: "success",
        text: draft.id ? "Opportunity updated." : "Opportunity created.",
      });
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Unable to save opportunity.";
      setDrawerSaveError(msg);
      setNotice({ type: "error", text: msg });
    } finally {
      setBusy(false);
    }
  };

  const remove = async (item: ManagedOpportunity) => {
    if (!window.confirm(`Delete “${item.name}”? You can restore it later from Action History.`)) return;
    setBusy(true);
    setNotice(null);
    try {
      const response = await fetch(`/api/admin/opportunities/${item.id}`, { method: "DELETE" });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || "Unable to delete opportunity.");
      await loadOpportunities();
      setNotice({ type: "success", text: "Opportunity deleted." });
    } catch (error) {
      setNotice({ type: "error", text: error instanceof Error ? error.message : "Unable to delete opportunity." });
    } finally {
      setBusy(false);
    }
  };

  const handleUpdateStatus = async (id: number, status: Enquiry["status"]) => {
    try {
      const res = await fetch(`/api/admin/enquiries/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Failed to update status.");
      setEnquiries((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
      if (selectedEnquiry && selectedEnquiry.id === id) {
        setSelectedEnquiry({ ...selectedEnquiry, status });
      }
    } catch (err) {
      setNotice({ type: "error", text: "Unable to update status. Please try again." });
    }
  };

  const handleDeleteEnquiry = async (id: number, clientName: string) => {
    if (!window.confirm(`Delete enquiry from “${clientName}”? This cannot be undone.`)) return;
    try {
      const res = await fetch(`/api/admin/enquiries/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete enquiry.");
      setEnquiries((prev) => prev.filter((e) => e.id !== id));
      if (selectedEnquiry && selectedEnquiry.id === id) setSelectedEnquiry(null);
      setNotice({ type: "success", text: "Enquiry deleted." });
    } catch (err) {
      setNotice({ type: "error", text: "Unable to delete enquiry." });
    }
  };

  const handleWithdrawConsent = async (id: number, clientName: string) => {
    if (!window.confirm(`Withdraw marketing consent for “${clientName}”?`)) return;
    try {
      const res = await fetch(`/api/admin/enquiries/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ marketingConsent: false }),
      });
      if (!res.ok) throw new Error("Failed to withdraw consent.");
      const nowIso = new Date().toISOString();
      setEnquiries((prev) =>
        prev.map((e) => (e.id === id ? { ...e, marketingConsent: false, consentTimestamp: nowIso } : e))
      );
      if (selectedEnquiry && selectedEnquiry.id === id) {
        setSelectedEnquiry({ ...selectedEnquiry, marketingConsent: false, consentTimestamp: nowIso });
      }
      setNotice({ type: "success", text: `Marketing consent withdrawn for ${clientName}.` });
    } catch {
      setNotice({ type: "error", text: "Unable to withdraw marketing consent." });
    }
  };

  const exportEnquiriesCsv = () => {
    const headers = ["ID", "Date", "Name", "Phone", "Email", "Category", "Source Page", "Status", "Marketing Consent", "Consent Timestamp", "Message"];
    const escapeCsv = (val: unknown) => `"${String(val ?? "").replace(/"/g, '""')}"`;
    const rows = filteredEnquiries.map((e) => [
      e.id,
      e.createdAt,
      e.name,
      e.phone,
      e.email,
      e.category,
      e.sourcePage,
      e.status,
      e.marketingConsent ? "Opted In" : "Enquiry Only",
      e.consentTimestamp || "",
      e.message,
    ]);
    const csv = [headers.map(escapeCsv).join(","), ...rows.map((r) => r.map(escapeCsv).join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `novohoms-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (checking)
    return (
      <main className="admin-shell admin-loading">
        <div className="admin-loader-mark" style={{ border: "none", background: "none", width: "auto", height: "auto" }}>
          <BrandMark size={44} />
        </div>
        <p>Opening workspace…</p>
      </main>
    );

  if (!authenticated)
    return (
      <main className="admin-login" translate="no">
        <section className="admin-login-brand">
          <a href="/" className="brand" style={{ color: "white" }} aria-label="NOVOHOMS home">
            <img
              src="/novohoms-logo-full.png"
              alt="NOVOHOMS"
              width={92}
              height={92}
              style={{ width: 92, height: 92, display: "block" }}
            />
          </a>
          <div>
            <p>Private workspace</p>
            <h1>
              Manage every
              <br />
              <em>opportunity.</em>
            </h1>
            <small>Projects and client leads managed here appear across the NOVOHOMS website.</small>
          </div>
          <span className="admin-login-index">ADMIN / 01</span>
        </section>
        <section className="admin-login-form">
          <form onSubmit={login}>
            <p className="admin-overline">Secure access</p>
            <h2>Welcome back.</h2>
            <p>Sign in with your NOVOHOMS administrator credentials.</p>
            {notice && <div className={`admin-notice ${notice.type}`}>{notice.text}</div>}
            <label>
              Email address
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="username"
                required
                placeholder="admin@example.com"
              />
            </label>
            <label>
              Password
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                required
                placeholder="Enter your password"
              />
            </label>
            <button type="submit" disabled={busy}>
              {busy ? "Signing in…" : "Sign in to dashboard"}
              <span>→</span>
            </button>
            <a href="/">← Return to website</a>
          </form>
        </section>
      </main>
    );

  return (
    <main className="admin-shell" translate="no">
      <aside className="admin-sidebar">
        <a href="/" className="brand" style={{ color: "white" }}>
          <BrandMark size={34} />
          <span>NOVOHOMS</span>
        </a>
        <nav>
          <button
            className={activeTab === "opportunities" ? "active" : ""}
            onClick={() => setActiveTab("opportunities")}
          >
            <i>01</i> Opportunities
          </button>
          <button
            className={activeTab === "enquiries" ? "active" : ""}
            onClick={() => setActiveTab("enquiries")}
            style={{ display: "flex", justifyContent: "space-between" }}
          >
            <span style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <i>02</i> Enquiries & Leads
            </span>
            {newEnquiriesCount > 0 && (
              <span
                style={{
                  background: "var(--admin-gold)",
                  color: "white",
                  fontSize: 10,
                  fontWeight: 700,
                  padding: "2px 8px",
                  borderRadius: 12,
                }}
              >
                {newEnquiriesCount} New
              </span>
            )}
          </button>
          <button
            className={activeTab === "articles" ? "active" : ""}
            onClick={() => {
              setActiveTab("articles");
              loadArticles();
            }}
          >
            <span style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <i>03</i> Articles
            </span>
          </button>
          <button
            className={activeTab === "history" ? "active" : ""}
            onClick={() => {
              setActiveTab("history");
              setHistoryFilter("ALL");
              setHistorySearch("");
              loadHistory();
            }}
          >
            <span style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <i>04</i> Action History
            </span>
          </button>
          <a href="/opportunities" target="_blank" rel="noreferrer">
            <i style={{ display: "grid", placeItems: "center" }}>
              <ExternalLinkIcon />
            </i>{" "}
            View live site
          </a>
        </nav>
        <div className="admin-user">
          <span>{(adminEmail || "AD").slice(0, 2).toUpperCase()}</span>
          <div>
            <b>{adminEmail || "Administrator"}</b>
            <small>Signed in</small>
          </div>
          <button onClick={logout} aria-label="Sign out" title="Sign out">
            <LogoutIcon />
          </button>
        </div>
      </aside>

      {/* TAB 1: OPPORTUNITIES */}
      {activeTab === "opportunities" && (
        <section className="admin-workspace">
          <header className="admin-topbar">
            <div>
              <p>Content management</p>
              <h1>Opportunities</h1>
            </div>
            <button className="admin-primary" onClick={() => openDraft(emptyDraft())}>
              <span>+</span> Add opportunity
            </button>
          </header>
          {notice && (
            <div className={`admin-notice ${notice.type}`}>
              {notice.text}
              <button onClick={() => setNotice(null)}>×</button>
            </div>
          )}
          <div className="admin-stats">
            <article>
              <span>Total projects</span>
              <b>{items.length.toString().padStart(2, "0")}</b>
              <small>All opportunity records</small>
            </article>
            <article>
              <span>Published</span>
              <b>{publishedCount.toString().padStart(2, "0")}</b>
              <small>Visible on the website</small>
            </article>
            <article>
              <span>Drafts</span>
              <b>{(items.length - publishedCount).toString().padStart(2, "0")}</b>
              <small>Hidden from visitors</small>
            </article>
            <article>
              <span>Featured</span>
              <b>{featuredCount.toString().padStart(2, "0")}</b>
              <small>Prioritized in listings</small>
            </article>
          </div>
          <div className="admin-list-card">
            <div className="admin-list-tools">
              <div>
                <h2>Project portfolio</h2>
                <p>Control what appears in Opportunities.</p>
              </div>
              <label className="admin-search">
                <SearchIcon />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search projects"
                />
              </label>
            </div>
            <div className="admin-table-head">
              <span>Project</span>
              <span>Status</span>
              <span>Visibility</span>
              <span>Order</span>
              <span>Actions</span>
            </div>
            <div className="admin-project-list">
              {filtered.map((item) => (
                <article key={item.id} className="admin-project-row">
                  <div className="admin-project-name">
                    <img src={item.image} alt="" />
                    <div>
                      <b>{item.name}</b>
                      <small>
                        {item.location} · {item.config}
                      </small>
                    </div>
                  </div>
                  <span className="admin-project-status">{item.status}</span>
                  <span className={`admin-visibility ${item.published ? "live" : "draft"}`}>
                    <i />
                    {item.published ? "Published" : "Draft"}
                  </span>
                  <span className="admin-order">{item.sortOrder.toString().padStart(2, "0")}</span>
                  <div className="admin-row-actions">
                    <button onClick={() => openDraft(item)}>Edit</button>
                    <a
                      href={`/properties/${item.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Preview ${item.name}`}
                      title="Preview page"
                    >
                      <ExternalLinkIcon />
                    </a>
                    <button
                      className="danger"
                      onClick={() => remove(item)}
                      aria-label={`Delete ${item.name}`}
                    >
                      ×
                    </button>
                  </div>
                </article>
              ))}
            </div>
            {!filtered.length && (
              <div className="admin-empty">
                <b>No matching opportunities</b>
                <p>Try another search or add a new project.</p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* TAB 2: ENQUIRIES / LEADS */}
      {activeTab === "enquiries" && (
        <section className="admin-workspace">
          <header className="admin-topbar">
            <div>
              <p>Lead management</p>
              <h1>Client Enquiries</h1>
            </div>
            <button
              className="admin-primary"
              style={{ background: "#2e7d58" }}
              onClick={() => {
                loadEnquiries();
                setNotice({ type: "success", text: "Enquiries refreshed." });
              }}
            >
              <RefreshIcon /> Refresh Leads
            </button>
          </header>
          {notice && (
            <div className={`admin-notice ${notice.type}`}>
              {notice.text}
              <button onClick={() => setNotice(null)}>×</button>
            </div>
          )}
          <div className="admin-stats">
            <article>
              <span>Total leads</span>
              <b>{enquiries.length.toString().padStart(2, "0")}</b>
              <small>All website enquiries</small>
            </article>
            <article style={{ borderTopColor: "#b35f52" }}>
              <span>New uncontacted</span>
              <b style={{ color: "#b35f52" }}>{newEnquiriesCount.toString().padStart(2, "0")}</b>
              <small>Awaiting response</small>
            </article>
            <article style={{ borderTopColor: "#4e9365" }}>
              <span>Contacted</span>
              <b>{enquiries.filter((e) => e.status === "Contacted").length.toString().padStart(2, "0")}</b>
              <small>In conversation</small>
            </article>
            <article>
              <span>Closed</span>
              <b>{enquiries.filter((e) => e.status === "Closed").length.toString().padStart(2, "0")}</b>
              <small>Completed leads</small>
            </article>
          </div>

          <div className="admin-list-card">
            <div className="admin-list-tools admin-list-tools-stacked">
              <div>
                <h2>Inbound Enquiries</h2>
                <p>Leads captured directly from website forms.</p>
              </div>
              <div className="admin-enquiries-toolbar">
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {["All", "New", "Contacted", "Follow-up", "Closed"].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatusFilter(st)}
                      style={{
                        padding: "6px 12px",
                        fontSize: 11,
                        cursor: "pointer",
                        border: "1px solid rgba(18,53,46,.15)",
                        background: statusFilter === st ? "var(--admin-ink)" : "white",
                        color: statusFilter === st ? "white" : "var(--admin-ink)",
                        fontWeight: 600,
                      }}
                    >
                      {st}
                    </button>
                  ))}
                </div>
                <select
                  value={consentFilter}
                  onChange={(e) => setConsentFilter(e.target.value as "All" | "Opted In" | "Enquiry Only")}
                  style={{
                    height: 34,
                    padding: "0 10px",
                    border: "1px solid rgba(18,53,46,.15)",
                    background: "white",
                    fontSize: 11,
                    fontWeight: 600,
                    color: "var(--admin-ink)",
                  }}
                >
                  <option value="All">All Consent</option>
                  <option value="Opted In">Marketing: Opted In</option>
                  <option value="Enquiry Only">Enquiry Only</option>
                </select>
                <button
                  type="button"
                  onClick={exportEnquiriesCsv}
                  style={{
                    height: 34,
                    padding: "0 12px",
                    border: "1px solid rgba(18,53,46,.2)",
                    background: "white",
                    color: "var(--admin-ink)",
                    fontSize: 11,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  ↓ Export CSV
                </button>
                <label className="admin-search">
                  <SearchIcon />
                  <input
                    value={enquiryQuery}
                    onChange={(e) => setEnquiryQuery(e.target.value)}
                    placeholder="Search name, phone, msg…"
                  />
                </label>
              </div>
            </div>

            <div className="admin-enquiry-table-head">
              <span>Date</span>
              <span>Client details</span>
              <span>Category / Page</span>
              <span>Message</span>
              <span>Status</span>
              <span>Actions</span>
            </div>

            <div className="admin-project-list">
              {filteredEnquiries.map((e) => {
                const dateStr = new Date(e.createdAt).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                });
                const timeStr = new Date(e.createdAt).toLocaleTimeString("en-IN", {
                  hour: "2-digit",
                  minute: "2-digit",
                });
                const waText = encodeURIComponent(
                  `Hi ${e.name}, this is from NOVOHOMS Advisory regarding your enquiry for ${e.category}. How can we assist you?`
                );
                const waLink = `https://wa.me/${formatWaPhone(e.phone)}?text=${waText}`;

                return (
                  <article key={e.id} className="admin-enquiry-row">
                    <div>
                      <b style={{ fontSize: 13, display: "block" }}>{dateStr}</b>
                      <small style={{ color: "#87928f", fontSize: 11 }}>{timeStr}</small>
                    </div>

                    <div>
                      <b style={{ fontSize: 15, fontFamily: "var(--serif)", display: "block" }}>
                        {e.name}
                      </b>
                      <small style={{ display: "block", color: "var(--ink)", fontWeight: 600 }}>
                        {e.phone}
                      </small>
                      {e.email && (
                        <small style={{ display: "block", color: "#667771" }}>{e.email}</small>
                      )}
                    </div>

                    <div>
                      <span
                        style={{
                          background: "#e8eff1",
                          color: "#1c4550",
                          padding: "3px 8px",
                          fontSize: 11,
                          fontWeight: 600,
                          borderRadius: 2,
                          display: "inline-block",
                        }}
                      >
                        {e.category}
                      </span>
                      {e.sourcePage && (
                        <small style={{ display: "block", color: "#87928f", marginTop: 4 }}>
                          {e.sourcePage}
                        </small>
                      )}
                      <small
                        style={{
                          display: "inline-block",
                          marginTop: 5,
                          padding: "2px 7px",
                          borderRadius: 2,
                          fontSize: 10,
                          fontWeight: 600,
                          background: e.marketingConsent ? "#eefbf3" : "#f3f1eb",
                          color: e.marketingConsent ? "#1b7340" : "#667771",
                        }}
                      >
                        {e.marketingConsent ? "Marketing: Opted In" : "Enquiry Only"}
                      </small>
                    </div>

                    <div>
                      <p
                        style={{
                          margin: 0,
                          fontSize: 13,
                          lineHeight: 1.45,
                          color: "#4a5a54",
                          display: "-webkit-box",
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                          cursor: "pointer",
                        }}
                        onClick={() => setSelectedEnquiry(e)}
                        title="Click to view full message"
                      >
                        {e.message || <i style={{ color: "#aaa" }}>No additional note.</i>}
                      </p>
                    </div>

                    <div>
                      <select
                        value={e.status}
                        onChange={(event) =>
                          handleUpdateStatus(e.id, event.target.value as Enquiry["status"])
                        }
                        style={{
                          fontSize: 11,
                          fontWeight: 600,
                          padding: "4px 8px",
                          border: "1px solid rgba(18,53,46,.2)",
                          background:
                            e.status === "New"
                              ? "#fdf2f2"
                              : e.status === "Contacted"
                              ? "#eefbf3"
                              : "#fff",
                          color:
                            e.status === "New"
                              ? "#9b1c1c"
                              : e.status === "Contacted"
                              ? "#1b7340"
                              : "var(--admin-ink)",
                          borderRadius: 2,
                          cursor: "pointer",
                        }}
                      >
                        <option value="New">● New</option>
                        <option value="Contacted">● Contacted</option>
                        <option value="Follow-up">● Follow-up</option>
                        <option value="Closed">● Closed</option>
                      </select>
                    </div>

                    <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                      <a
                        href={waLink}
                        target="_blank"
                        rel="noreferrer"
                        title="Chat on WhatsApp"
                        aria-label={`Chat with ${e.name} on WhatsApp`}
                        style={{
                          height: 30,
                          width: 30,
                          borderRadius: "50%",
                          background: "#2e7d58",
                          color: "white",
                          display: "grid",
                          placeItems: "center",
                        }}
                      >
                        <WhatsAppIcon size={14} />
                      </a>
                      <a
                        href={`tel:${e.phone}`}
                        title="Call Client"
                        aria-label={`Call ${e.name}`}
                        style={{
                          height: 30,
                          width: 30,
                          border: "1px solid rgba(18,53,46,.2)",
                          background: "white",
                          display: "grid",
                          placeItems: "center",
                          color: "var(--admin-ink)",
                        }}
                      >
                        <PhoneIcon />
                      </a>
                      <button
                        className="danger"
                        onClick={() => handleDeleteEnquiry(e.id, e.name)}
                        title="Delete enquiry"
                        aria-label={`Delete enquiry from ${e.name}`}
                        style={{ height: 30, width: 30 }}
                      >
                        ×
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            {!filteredEnquiries.length && (
              <div className="admin-empty">
                <b>No client enquiries found</b>
                <p>When visitors fill out forms on the website, they will appear here instantly.</p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* TAB 3: ARTICLES / JOURNAL */}
      {activeTab === "articles" && (
        <section className="admin-workspace">
          {notice && (
            <div className={`admin-notice ${notice.type}`}>
              {notice.text}
              <button onClick={() => setNotice(null)}>×</button>
            </div>
          )}
          <ArticlesManager
            articles={articles}
            opportunities={items}
            uploadFile={uploadFile}
            onRefresh={loadArticles}
            onNotice={setNotice}
          />
        </section>
      )}

      {/* TAB 4: ACTION HISTORY & AUDIT LOG */}
      {activeTab === "history" && (
        <section className="admin-workspace">
          <header className="admin-topbar">
            <div>
              <p>Audit trail & recovery</p>
              <h1>Action History</h1>
            </div>
            <button
              className="admin-primary"
              onClick={loadHistory}
              disabled={historyLoading}
            >
              <RefreshIcon /> {historyLoading ? "Refreshing..." : "Refresh log"}
            </button>
          </header>

          {notice && (
            <div className={`admin-notice ${notice.type}`}>
              {notice.text}
              <button onClick={() => setNotice(null)}>×</button>
            </div>
          )}

          <div className="admin-stats">
            <article>
              <span>Total operations</span>
              <b>{historyLogs.length.toString().padStart(2, "0")}</b>
              <small>All logged system events</small>
            </article>
            <article>
              <span>Today&apos;s activity</span>
              <b>
                {historyLogs
                  .filter(
                    (h) =>
                      new Date(h.createdAt).toDateString() ===
                      new Date().toDateString()
                  )
                  .length.toString()
                  .padStart(2, "0")}
              </b>
              <small>Modifications made today</small>
            </article>
            <article>
              <span>Reverted actions</span>
              <b>
                {historyLogs
                  .filter((h) => h.isUndone)
                  .length.toString()
                  .padStart(2, "0")}
              </b>
              <small>Successfully undone changes</small>
            </article>
            <article>
              <span>Active records</span>
              <b>
                {historyLogs
                  .filter((h) => !h.isUndone && h.actionType !== "UNDO")
                  .length.toString()
                  .padStart(2, "0")}
              </b>
              <small>Current irreversible/live edits</small>
            </article>
          </div>

          <div className="admin-list-card">
            <div className="admin-list-tools">
              <div>
                <h2>Audit timeline</h2>
                <p>Track all modifications with one-click undo and restore access.</p>
              </div>
              <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                <select
                  value={historyFilter}
                  onChange={(e) =>
                    setHistoryFilter(
                      e.target.value as "ALL" | "opportunity" | "enquiry" | "article"
                    )
                  }
                  style={{
                    height: 40,
                    padding: "0 14px",
                    border: "1px solid rgba(18,53,46,.15)",
                    background: "white",
                    fontSize: 12,
                    fontWeight: 500,
                    color: "var(--admin-ink)",
                  }}
                >
                  <option value="ALL">All Activities ({historyLogs.length})</option>
                  <option value="opportunity">
                    Opportunities ({historyLogs.filter((h) => h.entityType === "opportunity").length})
                  </option>
                  <option value="enquiry">
                    Enquiries & Leads ({historyLogs.filter((h) => h.entityType === "enquiry").length})
                  </option>
                  <option value="article">
                    Articles ({historyLogs.filter((h) => h.entityType === "article").length})
                  </option>
                </select>

                <select
                  value={consentFilter}
                  onChange={(e) => setConsentFilter(e.target.value as "All" | "Opted In" | "Enquiry Only")}
                  style={{
                    height: 34,
                    padding: "0 10px",
                    border: "1px solid rgba(18,53,46,.15)",
                    background: "white",
                    fontSize: 11,
                    fontWeight: 600,
                    color: "var(--admin-ink)",
                  }}
                >
                  <option value="All">All Consent</option>
                  <option value="Opted In">Marketing: Opted In</option>
                  <option value="Enquiry Only">Enquiry Only</option>
                </select>
                <button
                  type="button"
                  onClick={exportEnquiriesCsv}
                  style={{
                    height: 34,
                    padding: "0 12px",
                    border: "1px solid rgba(18,53,46,.2)",
                    background: "white",
                    color: "var(--admin-ink)",
                    fontSize: 11,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  ↓ Export CSV
                </button>
                <label className="admin-search">
                  <SearchIcon />
                  <input
                    value={historySearch}
                    onChange={(e) => setHistorySearch(e.target.value)}
                    placeholder="Search logs..."
                  />
                </label>
              </div>
            </div>

            <div className="admin-history-table-head">
              <span>Time & Admin</span>
              <span>Action</span>
              <span>Target</span>
              <span>Modification Details</span>
              <span style={{ textAlign: "right" }}>Undo Access</span>
            </div>

            <div className="admin-history-list">
              {filteredHistory.map((item) => (
                <article key={item.id} className="admin-history-row">
                  <div className="admin-hist-meta">
                    <span className="admin-hist-time-rel">
                      {formatTimeAgo(item.createdAt)}
                    </span>
                    <small className="admin-hist-time-exact">
                      {new Date(item.createdAt).toLocaleTimeString("en-IN", {
                        hour: "2-digit",
                        minute: "2-digit",
                        day: "2-digit",
                        month: "short",
                      })}
                    </small>
                    <span className="admin-hist-actor">{item.actorEmail}</span>
                  </div>

                  <div>{renderActionBadge(item.actionType)}</div>

                  <div className="admin-hist-entity">
                    <b>{item.entityName}</b>
                    <small>{item.entityType}</small>
                  </div>

                  <div className="admin-hist-desc">
                    <p>{item.description}</p>
                  </div>

                  <div className="admin-hist-actions">
                    {item.isUndone ? (
                      <span
                        className="admin-undone-badge"
                        title={
                          item.undoneAt
                            ? `Reverted on ${new Date(item.undoneAt).toLocaleString("en-IN")}`
                            : "Reverted"
                        }
                      >
                        ✓ Undone
                      </span>
                    ) : item.actionType !== "UNDO" ? (
                      <button
                        type="button"
                        className="admin-undo-btn"
                        disabled={undoingId === item.id}
                        onClick={() => handleUndo(item)}
                      >
                        {undoingId === item.id ? "Reverting…" : "↶ Undo"}
                      </button>
                    ) : (
                      <span className="admin-revert-badge">—</span>
                    )}
                  </div>
                </article>
              ))}
            </div>

            {!filteredHistory.length && (
              <div className="admin-empty">
                {historyLogs.length > 0 ? (
                  <>
                    <b>
                      No records found for{" "}
                      {historyFilter === "enquiry"
                        ? "Enquiries & Leads"
                        : historyFilter === "opportunity"
                        ? "Opportunities"
                        : "current filter"}
                      {historySearch ? ` matching "${historySearch}"` : ""}
                    </b>
                    <p style={{ maxWidth: 460, margin: "10px auto 20px" }}>
                      You have {historyLogs.length} activity records logged in other categories. Click below to view all activity history.
                    </p>
                    <button
                      type="button"
                      className="admin-primary"
                      style={{ margin: "0 auto", display: "inline-flex" }}
                      onClick={() => {
                        setHistoryFilter("ALL");
                        setHistorySearch("");
                      }}
                    >
                      Show All Activities ({historyLogs.length})
                    </button>
                  </>
                ) : (
                  <>
                    <b>No activity history found</b>
                    <p>
                      Administrative actions such as creating or editing projects and changing enquiry statuses will be recorded here automatically.
                    </p>
                  </>
                )}
              </div>
            )}
          </div>
        </section>
      )}

      {/* FULL ENQUIRY DETAIL MODAL */}
      {selectedEnquiry && (
        <div
          className="admin-drawer-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setSelectedEnquiry(null);
          }}
        >
          <div
            className="admin-drawer"
            style={{ maxWidth: 540, height: "auto", margin: "auto", borderRadius: 4 }}
          >
            <header>
              <div>
                <p>Enquiry Details</p>
                <h2>{selectedEnquiry.name}</h2>
              </div>
              <button onClick={() => setSelectedEnquiry(null)}>×</button>
            </header>
            <div style={{ padding: "30px 34px" }}>
              <p>
                <b>Phone:</b> {selectedEnquiry.phone}
              </p>
              {selectedEnquiry.email && (
                <p>
                  <b>Email:</b> {selectedEnquiry.email}
                </p>
              )}
              <p>
                <b>Interest / Category:</b> {selectedEnquiry.category}
              </p>
              {selectedEnquiry.sourcePage && (
                <p>
                  <b>Source Page:</b> {selectedEnquiry.sourcePage}
                </p>
              )}
              <p>
                <b>Date Received:</b>{" "}
                {new Date(selectedEnquiry.createdAt).toLocaleString("en-IN")}
              </p>
              <p>
                <b>Marketing Consent:</b>{" "}
                <span
                  style={{
                    color: selectedEnquiry.marketingConsent ? "#1b7340" : "#667771",
                    fontWeight: 600,
                  }}
                >
                  {selectedEnquiry.marketingConsent ? "Opted In" : "Not Opted In (Enquiry Only)"}
                </span>
                {selectedEnquiry.consentTimestamp && (
                  <small style={{ color: "#87928f", marginLeft: 8 }}>
                    ({new Date(selectedEnquiry.consentTimestamp).toLocaleString("en-IN")}
                    {selectedEnquiry.consentVersion ? ` · ${selectedEnquiry.consentVersion}` : ""})
                  </small>
                )}
              </p>
              <div style={{ marginTop: 20 }}>
                <b>Client Message:</b>
                <p
                  style={{
                    background: "white",
                    padding: 16,
                    border: "1px solid rgba(18,53,46,.12)",
                    borderRadius: 3,
                    marginTop: 8,
                    whiteSpace: "pre-wrap",
                  }}
                >
                  {selectedEnquiry.message || "No message provided."}
                </p>
              </div>
              <div style={{ marginTop: 24, display: "flex", gap: 12, flexWrap: "wrap" }}>
                <a
                  href={`https://wa.me/${formatWaPhone(selectedEnquiry.phone)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="button-link"
                  style={{ background: "#2e7d58" }}
                >
                  <span>Chat on WhatsApp</span>
                </a>
                <a
                  href={`tel:${selectedEnquiry.phone}`}
                  className="button-link"
                  style={{ background: "var(--ink)" }}
                >
                  <span>Call {selectedEnquiry.phone}</span>
                </a>
                {selectedEnquiry.marketingConsent && (
                  <button
                    type="button"
                    onClick={() => handleWithdrawConsent(selectedEnquiry.id, selectedEnquiry.name)}
                    style={{
                      border: "1px solid rgba(179,95,82,.4)",
                      background: "#fdf2f2",
                      color: "#9b1c1c",
                      padding: "0 16px",
                      minHeight: 50,
                      fontSize: 11,
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: "0.1em",
                      cursor: "pointer",
                    }}
                  >
                    Withdraw Marketing Consent
                  </button>
                )}
              </div>
            </div>
            <footer>
              <button type="button" onClick={() => setSelectedEnquiry(null)}>
                Close
              </button>
            </footer>
          </div>
        </div>
      )}

      {/* DRAWER FOR CREATING / EDITING OPPORTUNITY */}
      {draft && (
        <OpportunityEditorDrawer
          draft={draft}
          setDraft={setDraft}
          galleryItems={galleryItems}
          setGalleryItems={setGalleryItems}
          galleryText={galleryText}
          setGalleryText={setGalleryText}
          highlightsText={highlightsText}
          setHighlightsText={setHighlightsText}
          busy={busy}
          saveError={drawerSaveError}
          uploadFile={uploadFile}
          onSave={save}
          onClose={() => setDraft(null)}
        />
      )}
    </main>
  );
}
