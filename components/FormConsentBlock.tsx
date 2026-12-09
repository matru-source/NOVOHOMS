"use client";

import Link from "next/link";

export const FORM_CONSENT_VERSION = "2026-12-v1";

export function trackLeadConversion(source: string, category?: string) {
  if (typeof window === "undefined") return;
  const w = window as unknown as {
    fbq?: (...args: unknown[]) => void;
    gtag?: (...args: unknown[]) => void;
  };
  try {
    if (typeof w.fbq === "function") {
      w.fbq("track", "Lead", { content_name: source, content_category: category || "Real Estate" });
    }
    if (typeof w.gtag === "function") {
      w.gtag("event", "generate_lead", { event_category: category || "Enquiry", event_label: source });
    }
  } catch {
    // ignore tracking errors
  }
}

export function MarketingConsentCheckbox({
  id,
  checked,
  onChange,
}: {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label htmlFor={id} className="form-marketing-consent">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span>
        I would like to receive property updates, new project launches, market insights and
        promotional communications from NOVOHOMS via WhatsApp, SMS, telephone or email. I
        understand that I can withdraw my consent at any time.
      </span>
    </label>
  );
}

export function FormPrivacyNotice() {
  return (
    <p className="form-privacy-notice">
      By submitting this form, you acknowledge that you have read our{" "}
      <Link href="/privacy-policy" target="_blank" rel="noreferrer">
        Privacy Policy
      </Link>
      . NOVOHOMS will use the information you provide to respond to your enquiry and provide the
      services you request, in accordance with our{" "}
      <Link href="/privacy-policy" target="_blank" rel="noreferrer">
        Privacy Policy
      </Link>{" "}
      and applicable law.
    </p>
  );
}
