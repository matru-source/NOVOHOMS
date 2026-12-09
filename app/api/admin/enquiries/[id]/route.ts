import { NextResponse } from "next/server";
import { requireAdmin, sameOrigin } from "@/lib/admin-auth";
import {
  deleteEnquiry,
  updateEnquiryStatus,
  withdrawEnquiryMarketingConsent,
} from "@/lib/enquiry-store";

const unauthorized = () => NextResponse.json({ error: "Please sign in again." }, { status: 401 });

const ALLOWED_ENQUIRY_STATUSES = new Set(["New", "Contacted", "Follow-up", "Closed"]);

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    if (!sameOrigin(request)) return NextResponse.json({ error: "Invalid request." }, { status: 403 });
    const session = await requireAdmin();
    const id = Number((await params).id);
    if (!Number.isInteger(id) || id < 1) return NextResponse.json({ error: "Invalid ID." }, { status: 400 });
    const body = await request.json().catch(() => ({}));

    if (body.marketingConsent === false) {
      await withdrawEnquiryMarketingConsent(id, session.email);
      return NextResponse.json({ ok: true });
    }

    if (!body.status || !ALLOWED_ENQUIRY_STATUSES.has(String(body.status))) {
      return NextResponse.json({ error: "Invalid status value." }, { status: 400 });
    }
    await updateEnquiryStatus(id, body.status, session.email);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") return unauthorized();
    return NextResponse.json({ error: "Unable to update enquiry." }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    if (!sameOrigin(request)) return NextResponse.json({ error: "Invalid request." }, { status: 403 });
    const session = await requireAdmin();
    const id = Number((await params).id);
    if (!Number.isInteger(id) || id < 1) return NextResponse.json({ error: "Invalid ID." }, { status: 400 });
    await deleteEnquiry(id, session.email);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") return unauthorized();
    return NextResponse.json({ error: "Unable to delete enquiry." }, { status: 500 });
  }
}
