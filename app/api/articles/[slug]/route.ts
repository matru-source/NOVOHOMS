import { NextResponse } from "next/server";
import { getArticleBySlug } from "@/lib/article-store";

export const dynamic = "force-dynamic";

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const article = await getArticleBySlug((await params).slug, false);
    return article
      ? NextResponse.json({ article })
      : NextResponse.json({ error: "Not found" }, { status: 404 });
  } catch (error) {
    console.error("Unable to load article", error);
    return NextResponse.json({ error: "Article is temporarily unavailable." }, { status: 503 });
  }
}
