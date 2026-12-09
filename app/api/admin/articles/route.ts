import { NextResponse } from "next/server";
import { requireAdmin, sameOrigin } from "@/lib/admin-auth";
import { createArticle, ensureInitialArticles, listArticles } from "@/lib/article-store";

export const dynamic = "force-dynamic";
const unauthorized = () => NextResponse.json({ error: "Please sign in again." }, { status: 401 });

export async function GET() {
  try {
    await requireAdmin();
    await ensureInitialArticles();
    return NextResponse.json({ articles: await listArticles(true) });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") return unauthorized();
    console.error("Failed to list admin articles:", error);
    return NextResponse.json({ error: "Unable to load articles." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    if (!sameOrigin(request)) return NextResponse.json({ error: "Invalid request." }, { status: 403 });
    const session = await requireAdmin();
    const article = await createArticle(await request.json(), session.email);
    return NextResponse.json({ article }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") return unauthorized();
    const message =
      error instanceof Error && /required|valid/i.test(error.message)
        ? error.message
        : "Unable to create article. Check that the slug is unique.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
