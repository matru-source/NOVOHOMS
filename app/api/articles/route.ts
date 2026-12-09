import { NextResponse } from "next/server";
import { ensureInitialArticles, listArticles } from "@/lib/article-store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureInitialArticles();
    return NextResponse.json({ articles: await listArticles(false) });
  } catch (error) {
    console.error("Unable to list articles", error);
    return NextResponse.json({ error: "Articles are temporarily unavailable." }, { status: 503 });
  }
}
