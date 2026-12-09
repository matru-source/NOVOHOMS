import { NextResponse } from "next/server";
import { requireAdmin, sameOrigin } from "@/lib/admin-auth";
import { deleteArticle, updateArticle } from "@/lib/article-store";

const unauthorized = () => NextResponse.json({ error: "Please sign in again." }, { status: 401 });

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    if (!sameOrigin(request)) return NextResponse.json({ error: "Invalid request." }, { status: 403 });
    const session = await requireAdmin();
    const id = Number((await params).id);
    if (!Number.isInteger(id) || id < 1) {
      return NextResponse.json({ error: "Invalid article ID." }, { status: 400 });
    }
    const article = await updateArticle(id, await request.json(), session.email);
    return NextResponse.json({ article });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") return unauthorized();
    const message =
      error instanceof Error && /required|valid|not found/i.test(error.message)
        ? error.message
        : "Unable to save article. Check that the slug is unique.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    if (!sameOrigin(request)) return NextResponse.json({ error: "Invalid request." }, { status: 403 });
    const session = await requireAdmin();
    const id = Number((await params).id);
    if (!Number.isInteger(id) || id < 1) {
      return NextResponse.json({ error: "Invalid article ID." }, { status: 400 });
    }
    await deleteArticle(id, session.email);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") return unauthorized();
    return NextResponse.json({ error: "Unable to delete article." }, { status: 500 });
  }
}
