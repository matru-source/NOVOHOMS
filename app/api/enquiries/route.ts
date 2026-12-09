import { NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/admin-auth";
import { createEnquiry } from "@/lib/enquiry-store";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const forwarded = request.headers.get("x-forwarded-for");
    const ip =
      (forwarded ? forwarded.split(",")[0].trim() : null) ||
      request.headers.get("x-real-ip") ||
      request.headers.get("cf-connecting-ip") ||
      "local";

    if (!checkRateLimit(`enquiry:${ip}`, 10, 10 * 60_000)) {
      return NextResponse.json(
        { error: "Too many submissions. Please wait a few minutes before trying again." },
        { status: 429 }
      );
    }

    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    if (body.website || body.company_website) {
      // Honeypot triggered: pretend success without saving spam
      return NextResponse.json({ ok: true }, { status: 201 });
    }

    const name = String(body.name ?? "").trim();
    const phone = String(body.phone ?? "").trim();
    const email = String(body.email ?? "").trim();

    if (!name || !phone) {
      return NextResponse.json(
        { error: "Name and phone number are required." },
        { status: 400 }
      );
    }

    const phoneDigits = phone.replace(/\D/g, "");
    if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      return NextResponse.json(
        { error: "Please enter a valid phone number (7 to 15 digits)." },
        { status: 400 }
      );
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const enquiry = await createEnquiry({
      name,
      phone,
      email,
      category: typeof body.category === "string" ? body.category : undefined,
      message: typeof body.message === "string" ? body.message : undefined,
      sourcePage: typeof body.sourcePage === "string" ? body.sourcePage : undefined,
      marketingConsent: Boolean(body.marketingConsent),
      consentVersion: typeof body.consentVersion === "string" ? body.consentVersion : undefined,
    });
    return NextResponse.json({ ok: true, id: enquiry.id }, { status: 201 });
  } catch (error) {
    console.error("Error creating enquiry:", error);
    const isValidation = error instanceof Error && /required/i.test(error.message);
    return NextResponse.json(
      { error: isValidation ? error.message : "Unable to submit enquiry right now. Please try again or reach us on WhatsApp." },
      { status: isValidation ? 400 : 500 }
    );
  }
}
