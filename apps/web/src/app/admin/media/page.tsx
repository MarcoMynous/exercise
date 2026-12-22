import { db, desc, mediaAssets } from "@atelier/db";
import { AdminMediaLibrary } from "@/components/admin/AdminMediaLibrary";

export default async function AdminMediaPage() {
  const rows = await db
    .select()
    .from(mediaAssets)
    .orderBy(desc(mediaAssets.createdAt));

  return (
    <AdminMediaLibrary
      assets={rows.map((r) => ({
        id: r.id,
        title: r.title,
        assetType: r.assetType === "video" ? "video" : "image",
        folder: r.folder,
        url: r.url,
        sizeKb: r.sizeKb,
        createdAt: r.createdAt.toISOString(),
      }))}
    />
  );
}
