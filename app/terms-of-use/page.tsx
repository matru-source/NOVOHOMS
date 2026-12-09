import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/InnerPage";

export const metadata: Metadata = {
  title: "Terms of Use",
  description:
    "Terms and conditions governing the use of the NOVOHOMS real estate advisory platform, property listings, disclaimers, RERA disclosures, and advisory services.",
  alternates: { canonical: "/terms-of-use" },
};

const sections: { title: string; paragraphs: string[] }[] = [
  {
    title: "Nature of Services",
    paragraphs: [
      "By accessing or using novohoms.com, you agree to be bound by these Terms of Use. NOVOHOMS provides real estate advisory, property marketing, buyer assistance, project curation, and related consultation services, as applicable to the specific engagement.",
      "Unless expressly agreed in writing for a specific transaction or mandate, NOVOHOMS acts as an advisory and marketing platform connecting prospective buyers, tenants, and investors with relevant real estate opportunities.",
    ],
  },
  {
    title: "Property Information Disclaimer",
    paragraphs: [
      "Property information displayed on this website—including prices, availability, floor plans, specifications, area measurements, amenities, photographs, artistic renders, possession timelines, and project details—may be provided by developers, property owners, or other third parties.",
      "While NOVOHOMS strives to present accurate and updated details, such information is for general guidance only and must be independently verified with the relevant developer, owner, or authorised source before making any booking, payment, or transaction decision.",
    ],
  },
  {
    title: "Pricing & Availability",
    paragraphs: [
      "All quoted prices, payment plans, promotional offers, taxes, stamp duty, registration charges, GST, other government levies, and unit availability are subject to change without prior notice.",
      "Final prices, payment schedules, and applicable statutory or developer charges must be confirmed directly with the relevant developer or authorised seller at the time of booking.",
    ],
  },
  {
    title: "Property Due Diligence",
    paragraphs: [
      "Prospective buyers, lessees, and investors are advised to independently verify property title, ownership records, statutory approvals, encumbrances, applicable RERA registrations and disclosures, building permissions, sanctioned plans, allotment terms, and all contractual documents before entering into any transaction.",
      "NOVOHOMS does not claim to have verified any property, title, or document unless such verification has been explicitly completed and confirmed in writing.",
    ],
  },
  {
    title: "RERA & Regulatory Disclosures",
    paragraphs: [
      "Applicable project RERA registration numbers, promoter details, and regulatory disclosures are displayed on individual project listings wherever required under the Real Estate (Regulation and Development) Act, 2016 (RERA) and relevant state rules.",
      "Where agent or intermediary registration applies to a specific transaction or jurisdiction, relevant registration details will be disclosed in accordance with law. Nothing in these Terms of Use is intended to waive, limit, or avoid any statutory obligation under RERA or other applicable Indian laws.",
    ],
  },
  {
    title: "No Guaranteed Investment Returns",
    paragraphs: [
      "Property descriptions, market insights, articles, yield estimates, and investment-related commentary published on NOVOHOMS are provided strictly for general informational purposes.",
      "Real estate values and rental markets fluctuate. NOVOHOMS does not guarantee capital appreciation, rental income, occupancy, resale value, liquidity, or investment returns of any kind.",
    ],
  },
  {
    title: "Third-Party Developers & Service Providers",
    paragraphs: [
      "Real estate transactions involve independent third parties including developers, builders, landowners, sellers, banks, housing finance institutions, and legal advisors. NOVOHOMS is not a party to the sale, lease, or financing contract between you and any developer, seller, or lender unless expressly stated in writing.",
      "All contractual obligations, construction quality, delivery timelines, warranties, and post-sale remedies for a property transaction are governed solely by the executed transaction documents and applicable law.",
    ],
  },
  {
    title: "Fees & Commercial Arrangements",
    paragraphs: [
      "Where NOVOHOMS charges any advisory fee, consultation fee, brokerage, commission, or service charge to a client or partner, the applicable fee structure and payment terms will be clearly disclosed and agreed in writing before you commit to any paid service.",
      "For certain developer-marketed projects, NOVOHOMS may receive marketing or channel partner compensation from the developer or seller without additional cost to the buyer, unless otherwise disclosed.",
    ],
  },
  {
    title: "Website Content & Intellectual Property",
    paragraphs: [
      "All original text, editorial articles, branding, logos, layouts, graphics, and compilations on novohoms.com are the intellectual property of NOVOHOMS or its licensors and are protected by applicable copyright, trademark, and intellectual property laws.",
      "You may view and print content solely for personal, non-commercial property evaluation. You must not copy, reproduce, scrape, republish, modify, or commercially exploit any website content without prior written permission from NOVOHOMS.",
    ],
  },
  {
    title: "Limitation of Liability",
    paragraphs: [
      "To the extent permitted by applicable law, the website is provided on an 'as-is' and 'as-available' basis, and NOVOHOMS shall not be liable for any indirect, incidental, consequential, or special damages arising out of your use of the website or reliance on third-party property information.",
      "Nothing in these Terms of Use excludes or limits liability that cannot legally be excluded under Indian law, including liability for fraud, willful misconduct, or mandatory rights under applicable consumer protection legislation.",
    ],
  },
  {
    title: "Governing Law & Disputes",
    paragraphs: [
      "These Terms of Use are governed by and construed in accordance with the laws of India. Subject to mandatory legal requirements and statutory consumer forums, any dispute arising out of or in connection with these Terms of Use or your use of this website shall be subject to the exclusive jurisdiction of the competent courts in Bhubaneswar, Odisha.",
    ],
  },
];

export default function Terms() {
  return (
    <>
      <PageHero
        eyebrow="Legal · Updated 09 December 2026"
        title={
          <>
            Terms
            <br />
            <em>of Use.</em>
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
          <h2>12. Privacy &amp; Contact</h2>
          <p>
            Your use of our website and enquiry forms is also governed by our{" "}
            <Link href="/privacy-policy" style={{ textDecoration: "underline", color: "var(--gold)" }}>
              Privacy Policy
            </Link>
            . For legal or regulatory queries, write to{" "}
            <a href="mailto:hello@novohoms.com" style={{ textDecoration: "underline" }}>
              hello@novohoms.com
            </a>
            .
          </p>
        </section>
      </article>
    </>
  );
}
