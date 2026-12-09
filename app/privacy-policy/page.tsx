import type { Metadata } from "next";
import { PageHero } from "@/components/InnerPage";
import { whatsapp } from "@/data/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "NOVOHOMS privacy policy explaining enquiry data use, optional marketing consent, analytics cookies, and how to withdraw consent.",
  alternates: { canonical: "/privacy-policy" },
};

const sections: { title: string; paragraphs: string[] }[] = [
  {
    title: "Who We Are",
    paragraphs: [
      "NOVOHOMS is a real estate advisory platform based in Saheed Nagar, Bhubaneswar, Odisha, India. You can contact our team at hello@novohoms.com or +91 97779 58275.",
    ],
  },
  {
    title: "Information We Collect",
    paragraphs: [
      "We collect information you provide directly through our website forms, WhatsApp, telephone, or email—including your name, phone number, email address, property category, project preferences, budget, timeline, and enquiry notes.",
      "When you submit an enquiry form, we also record whether you opted in to optional marketing communications, along with the consent timestamp, source page, and consent wording version.",
    ],
  },
  {
    title: "Enquiry Processing vs. Marketing Consent",
    paragraphs: [
      "When you submit an enquiry, NOVOHOMS uses your details to respond to your specific request, arrange callbacks or site visits, and provide the advisory services you asked for.",
      "Submitting an enquiry does not automatically opt you into promotional or marketing communications. Marketing updates (such as new project launches, market insights, and promotional offers via WhatsApp, SMS, telephone, or email) are sent only if you separately tick the optional marketing consent checkbox.",
    ],
  },
  {
    title: "How We Share Information",
    paragraphs: [
      "We do not sell or rent your personal information. Your enquiry details may be shared with relevant property developers, owners, or authorised partners strictly when needed to fulfil your specific property enquiry, with technology service providers bound by confidentiality, or where required by law.",
    ],
  },
  {
    title: "Cookies, Analytics & Advertising Pixels",
    paragraphs: [
      "Our website uses essential cookies and third-party analytics/advertising tools—including Meta Pixel and Google Analytics / Google Ads—to measure website traffic, understand visitor interests, and improve ad relevance.",
      "You can manage or block cookies at any time through your browser settings or platform ad-preference controls.",
    ],
  },
  {
    title: "Data Retention & Security",
    paragraphs: [
      "Enquiry and consent records are retained only for as long as necessary to fulfil your request, maintain statutory/compliance records, or for up to three years unless you request deletion earlier. We apply reasonable technical and organisational safeguards to protect your data.",
    ],
  },
  {
    title: "Your Rights & How to Withdraw Marketing Consent",
    paragraphs: [
      "You have the right to access, correct, or request deletion of your personal information held by NOVOHOMS, and you may withdraw your marketing consent at any time without affecting your ability to submit enquiries or receive requested advisory support.",
      "To withdraw marketing consent or request data deletion, email us at hello@novohoms.com with the subject line 'Withdraw Marketing Consent' (include your phone number or email), or message our team on WhatsApp (+91 97779 58275) with 'STOP UPDATES'. We will update your preference promptly.",
    ],
  },
];

export default function Privacy() {
  return (
    <>
      <PageHero
        eyebrow="Legal · Updated 09 December 2026"
        title={
          <>
            Privacy
            <br />
            <em>Policy.</em>
          </>
        }
      />
      <article className="content-section legal">
        {sections.map((section, i) => (
          <section key={section.title}>
            <h2>
              {i + 1}. {section.title}
            </h2>
            {section.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </section>
        ))}
        <section>
          <h2>8. Contact for Privacy Requests</h2>
          <p>
            Email{" "}
            <a href="mailto:hello@novohoms.com" style={{ textDecoration: "underline" }}>
              hello@novohoms.com
            </a>{" "}
            or{" "}
            <a href={whatsapp} target="_blank" rel="noreferrer" style={{ textDecoration: "underline", color: "var(--gold)" }}>
              message us on WhatsApp
            </a>{" "}
            for any privacy or consent-withdrawal request.
          </p>
        </section>
      </article>
    </>
  );
}
