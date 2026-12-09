"use client";

import { FormEvent, useState } from "react";
import {
  FORM_CONSENT_VERSION,
  FormPrivacyNotice,
  MarketingConsentCheckbox,
  trackLeadConversion,
} from "./FormConsentBlock";

interface Props {
  propertyName: string;
  brochureUrl?: string;
  floorPlanUrl?: string;
  siteVisitAvailable?: boolean;
}

export function PropertyLeadGate({
  propertyName,
  brochureUrl,
  floorPlanUrl,
  siteVisitAvailable = true,
}: Props) {
  const [modalMode, setModalMode] = useState<"brochure" | "floorplan" | "sitevisit" | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [completed, setCompleted] = useState<{
    docUrl?: string;
    waUrl: string;
    mode: "brochure" | "floorplan" | "sitevisit";
  } | null>(null);

  const activeDocUrl =
    modalMode === "brochure" ? brochureUrl : modalMode === "floorplan" ? floorPlanUrl : "";

  const openModal = (mode: "brochure" | "floorplan" | "sitevisit") => {
    setModalMode(mode);
    setError(null);
    setCompleted(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!modalMode) return;
    if (!name.trim() || !phone.trim()) {
      setError("Please enter your name and WhatsApp / phone number.");
      return;
    }
    const phoneDigits = phone.replace(/\D/g, "");
    if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      setError("Please enter a valid 7 to 15 digit phone / WhatsApp number.");
      return;
    }
    const requiresEmail = modalMode === "brochure" || modalMode === "floorplan";
    if (requiresEmail && !email.trim()) {
      setError("Please enter your email address to download.");
      return;
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    setBusy(true);
    setError(null);

    const actionLabel =
      modalMode === "brochure"
        ? "Brochure Download"
        : modalMode === "floorplan"
        ? "Floor Plan Download"
        : "Site Visit Request";

    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
          category: `${propertyName} — ${actionLabel}`,
          message:
            modalMode === "sitevisit"
              ? `Requested a site visit for ${propertyName}.${preferredDate ? ` Preferred date/time: ${preferredDate}` : ""}`
              : `Requested ${actionLabel} for ${propertyName}.`,
          sourcePage: `Property: ${propertyName} (${actionLabel})`,
          marketingConsent,
          consentVersion: FORM_CONSENT_VERSION,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Unable to submit request.");

      trackLeadConversion(actionLabel, propertyName);

      const waMsg = encodeURIComponent(
        modalMode === "sitevisit"
          ? `Hi NOVOHOMS, my name is ${name.trim()}. I would like to schedule a site visit for ${propertyName}${
              preferredDate ? ` (${preferredDate})` : ""
            }.`
          : `Hi NOVOHOMS, my name is ${name.trim()}. I just requested the ${
              modalMode === "brochure" ? "brochure" : "floor plan"
            } for ${propertyName} and would like to know more.`
      );
      const waUrl = `https://wa.me/919777958275?text=${waMsg}`;

      setCompleted({
        docUrl: activeDocUrl || undefined,
        waUrl,
        mode: modalMode,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  if (!brochureUrl && !floorPlanUrl && !siteVisitAvailable) return null;

  return (
    <>
      <div className="property-gate-actions">
        {brochureUrl && (
          <button
            type="button"
            className="button-link"
            onClick={() => openModal("brochure")}
          >
            <span>Download Brochure (PDF)</span>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 4v12m0 0l-5-5m5 5l5-5M5 20h14" />
            </svg>
          </button>
        )}
        {floorPlanUrl && (
          <button
            type="button"
            className="button-link button-light"
            onClick={() => openModal("floorplan")}
          >
            <span>Download Floor Plan</span>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 4v12m0 0l-5-5m5 5l5-5M5 20h14" />
            </svg>
          </button>
        )}
        {siteVisitAvailable && (
          <button
            type="button"
            className="button-link button-light"
            onClick={() => openModal("sitevisit")}
          >
            <span>Schedule Site Visit</span>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 12h13M13 6l6 6-6 6" />
            </svg>
          </button>
        )}
      </div>

      {modalMode && (
        <div
          className="property-modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setModalMode(null);
          }}
        >
          <div className="property-modal-card" role="dialog" aria-modal="true">
            <div className="property-modal-header">
              <div>
                <p className="eyebrow" style={{ marginBottom: 6 }}>
                  {propertyName}
                </p>
                <h3>
                  {modalMode === "brochure"
                    ? "Download Project Brochure"
                    : modalMode === "floorplan"
                    ? "Download Floor Plan"
                    : "Schedule a Site Visit"}
                </h3>
              </div>
              <button
                type="button"
                className="property-modal-close"
                onClick={() => setModalMode(null)}
                aria-label="Close modal"
              >
                ×
              </button>
            </div>

            {completed ? (
              <div style={{ textAlign: "center", padding: "14px 0" }}>
                <p style={{ color: "#2e7d58", fontWeight: 600, marginBottom: 18 }}>
                  {completed.mode === "sitevisit"
                    ? "✓ Site visit request saved! Connect with our advisor on WhatsApp to confirm your slot."
                    : "✓ Details verified! Your document is ready and you can connect with our advisor on WhatsApp."}
                </p>
                <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
                  {completed.docUrl && (
                    <a
                      href={completed.docUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="button-link"
                    >
                      <span>Open PDF Document ↗</span>
                    </a>
                  )}
                  <a
                    href={completed.waUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="button-link"
                    style={{ background: "#2e7d58" }}
                  >
                    <span>Continue on WhatsApp ↗</span>
                  </a>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="property-modal-form">
                {error && <div className="property-modal-error">{error}</div>}
                <div className="field">
                  <label htmlFor="gate-name">Full Name *</label>
                  <input
                    id="gate-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                  />
                </div>
                <div className="field">
                  <label htmlFor="gate-phone">WhatsApp / Phone Number *</label>
                  <input
                    id="gate-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                  />
                </div>
                <div className="field">
                  <label htmlFor="gate-email">
                    Email Address {modalMode !== "sitevisit" ? "*" : ""}
                  </label>
                  <input
                    id="gate-email"
                    type="email"
                    required={modalMode !== "sitevisit"}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                  />
                </div>
                {modalMode === "sitevisit" && (
                  <div className="field">
                    <label htmlFor="gate-date">Preferred Date &amp; Time</label>
                    <input
                      id="gate-date"
                      type="text"
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      placeholder="e.g. Saturday 11:00 AM"
                    />
                  </div>
                )}

                <MarketingConsentCheckbox
                  id="gate-marketing-consent"
                  checked={marketingConsent}
                  onChange={setMarketingConsent}
                />

                <button
                  type="submit"
                  className="button-link"
                  disabled={busy}
                  style={{ width: "100%", marginTop: 14 }}
                >
                  <span>
                    {busy
                      ? "Processing…"
                      : modalMode === "sitevisit"
                      ? "Request Site Visit"
                      : "Unlock Document & WhatsApp"}
                  </span>
                </button>
                <FormPrivacyNotice />
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
