import { NextResponse } from "next/server";
import { requireAdmin, sameOrigin } from "@/lib/admin-auth";
import { saveUploadedMedia } from "@/lib/media-store";

export const dynamic = "force-dynamic";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
  "application/pdf",
]);

function verifyFileSignature(bytes: Uint8Array, mimeType: string): boolean {
  if (bytes.length < 4) return false;
  switch (mimeType) {
    case "application/pdf":
      // %PDF-
      return bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46;
    case "image/png":
      return bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
    case "image/jpeg":
      return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    case "image/gif":
      return bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38;
    case "image/webp":
      return (
        bytes.length >= 12 &&
        bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
        bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50
      );
    case "image/avif":
      return (
        bytes.length >= 12 &&
        bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70
      );
    default:
      return false;
  }
}

export async function POST(request: Request) {
  try {
    if (!sameOrigin(request)) {
      return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
    }
    await requireAdmin();

    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof Blob)) {
      return NextResponse.json({ error: "No image file provided." }, { status: 400 });
    }

    const mimeType = file.type || "image/jpeg";
    if (!ALLOWED_MIME_TYPES.has(mimeType)) {
      return NextResponse.json(
        { error: `Unsupported file type (${mimeType}). Please upload JPG, PNG, WebP, GIF, AVIF, or PDF.` },
        { status: 400 }
      );
    }

    // Keep under Vercel's 4.5MB serverless request body limit
    const MAX_SIZE = 4 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      return NextResponse.json(
        { error: "File is too large. Please upload a file under 4MB." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);
    if (!verifyFileSignature(bytes, mimeType)) {
      return NextResponse.json(
        { error: "File content does not match its declared type. Please upload a valid image or PDF." },
        { status: 400 }
      );
    }
    const base64Data = Buffer.from(arrayBuffer).toString("base64");
    const filename = (file as { name?: string }).name || `upload-${Date.now()}.jpg`;

    const result = await saveUploadedMedia(filename, mimeType, file.size, base64Data);

    return NextResponse.json({
      success: true,
      url: result.url,
      id: result.id,
      filename: result.filename,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized. Please sign in again." }, { status: 401 });
    }
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to upload image." },
      { status: 500 }
    );
  }
}
