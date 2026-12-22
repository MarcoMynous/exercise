import { NextResponse } from "next/server";
import { z } from "zod";
import { db, eq, mediaAssets } from "@atelier/db";
import { getAdminSession, logAuditEvent } from "@/lib/admin-auth";

const createAssetSchema = z.object({
  title: z.string().trim().min(2).max(120),
  assetType: z.enum(["image", "video"]),
  folder: z.string().trim().min(2).max(60),
  url: z.string().trim().min(1).max(500),
  sizeKb: z.number().int().min(0).default(120),
});

export async function POST(request: Request) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = createAssetSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid media asset fields" }, { status: 400 });
  }

  const [created] = await db
    .insert(mediaAssets)
    .values(parsed.data)
    .returning();

  await logAuditEvent({
    actorId: admin.id,
    actorEmail: admin.email,
    action: "media.added",
    targetType: "media_asset",
    targetId: created.id,
    details: `Added ${created.assetType} "${created.title}" in ${created.folder}`,
  });

  return NextResponse.json({ ok: true, asset: created }, { status: 201 });
}

export async function DELETE(request: Request) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Asset id required" }, { status: 400 });
  }

  const [deleted] = await db
    .delete(mediaAssets)
    .where(eq(mediaAssets.id, id))
    .returning();

  if (deleted) {
    await logAuditEvent({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "media.deleted",
      targetType: "media_asset",
      targetId: deleted.id,
      details: `Removed media asset "${deleted.title}"`,
    });
  }

  return NextResponse.json({ ok: true });
}
