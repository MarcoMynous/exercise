import { NextResponse } from "next/server";
import { z } from "zod";
import { createR2PresignedUpload, isR2Configured } from "@atelier/storage";
import { getAdminSession } from "@/lib/admin-auth";

const presignSchema = z.object({
  filename: z.string().trim().min(1).max(160),
  contentType: z.string().trim().min(3).max(100),
  folder: z.string().trim().min(1).max(60).default("media"),
});

function sanitizeSegment(input: string) {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export async function POST(request: Request) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (!isR2Configured()) {
    return NextResponse.json(
      {
        error:
          "Cloudflare R2 API credentials (R2_ACCESS_KEY_ID & R2_SECRET_ACCESS_KEY) are not configured yet on Vercel.",
      },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = presignSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid upload request" }, { status: 400 });
  }

  const { filename, contentType, folder } = parsed.data;
  if (!contentType.startsWith("image/") && !contentType.startsWith("video/")) {
    return NextResponse.json(
      { error: "Only image and video files are allowed." },
      { status: 400 }
    );
  }

  const safeFolder = sanitizeSegment(folder) || "media";
  const safeName = sanitizeSegment(filename) || "asset";
  const key = `${safeFolder}/${Date.now()}-${safeName}`;

  const result = await createR2PresignedUpload({
    key,
    contentType,
    expiresInSeconds: 900,
  });

  return NextResponse.json(result);
}
