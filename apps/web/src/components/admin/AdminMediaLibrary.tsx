"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  Check,
  Copy,
  Film,
  Image as ImageIcon,
  Plus,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";

export interface MediaAssetDTO {
  id: string;
  title: string;
  assetType: "video" | "image";
  folder: string;
  url: string;
  sizeKb: number;
  createdAt: string;
}

export function AdminMediaLibrary({ assets }: { assets: MediaAssetDTO[] }) {
  const router = useRouter();
  const [folder, setFolder] = useState("All");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState("");
  const [assetType, setAssetType] = useState<"video" | "image">("video");
  const [newFolder, setNewFolder] = useState("Exercise Videos");
  const [url, setUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadFolder, setUploadFolder] = useState("Exercise Videos");

  const handleDirectUpload = async (file: File) => {
    setUploadError(null);
    setUploadProgress(2);
    try {
      const presignRes = await fetch("/api/admin/media/presign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename: file.name,
          contentType: file.type || "application/octet-stream",
          folder: uploadFolder,
        }),
      });
      const presignData = await presignRes.json().catch(() => ({}));
      if (!presignRes.ok) {
        throw new Error(presignData.error || "Could not prepare R2 upload.");
      }

      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("PUT", presignData.uploadUrl);
        xhr.setRequestHeader(
          "Content-Type",
          file.type || "application/octet-stream"
        );
        xhr.upload.onprogress = (evt) => {
          if (evt.lengthComputable) {
            setUploadProgress(Math.round((evt.loaded / evt.total) * 95));
          }
        };
        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve();
          } else {
            reject(new Error(`Upload failed with status ${xhr.status}`));
          }
        };
        xhr.onerror = () => reject(new Error("Network error during R2 upload"));
        xhr.send(file);
      });

      setUploadProgress(98);
      const assetTitle = file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
      const assetKind = file.type.startsWith("video/") ? "video" : "image";

      const regRes = await fetch("/api/admin/media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: assetTitle || file.name,
          assetType: assetKind,
          folder: uploadFolder,
          url: presignData.publicUrl,
          sizeKb: Math.max(1, Math.round(file.size / 1024)),
        }),
      });
      if (!regRes.ok) {
        throw new Error("Uploaded to R2, but failed to register in library.");
      }
      setUploadProgress(null);
      router.refresh();
    } catch (err) {
      setUploadProgress(null);
      setUploadError(
        err instanceof Error ? err.message : "Upload failed. Please try again."
      );
    }
  };

  const folders = useMemo(
    () => ["All", ...Array.from(new Set(assets.map((a) => a.folder)))],
    [assets]
  );

  const filtered = useMemo(
    () => (folder === "All" ? assets : assets.filter((a) => a.folder === folder)),
    [assets, folder]
  );

  const copyUrl = (id: string, assetUrl: string) => {
    navigator.clipboard.writeText(assetUrl);
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1500);
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          assetType,
          folder: newFolder,
          url,
        }),
      });
      if (res.ok) {
        setShowAdd(false);
        setTitle("");
        setUrl("");
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/admin/media?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    router.refresh();
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-semibold tracking-tight text-deep-charcoal">
            Media Library
          </h1>
          <p className="mt-0.5 text-[14px] text-muted-sage">
            Reusable workout videos, stylized figures, recipe photography, and
            brand assets. (Ready for Cloudflare R2 direct uploads.)
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[9px] bg-burgundy px-4 text-[13px] font-semibold text-pure-white hover:bg-burgundy-hover"
        >
          <Plus className="h-4 w-4" />
          Register Media Asset
        </button>
      </div>

      {/* Direct Cloudflare R2 Uploader */}
      <section className="flex flex-col gap-3 rounded-2xl border border-dashed border-soft-sage bg-pale-sage/50 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-pure-white text-burgundy">
            <UploadCloud className="h-5 w-5" />
          </span>
          <div>
            <p className="text-[14.5px] font-semibold text-deep-charcoal">
              Direct upload to Cloudflare R2
            </p>
            <p className="text-[12.5px] text-muted-sage">
              Upload workout walkthrough videos (.mp4) or recipe photos directly
              to your R2 CDN bucket.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={uploadFolder}
            onChange={(e) => setUploadFolder(e.target.value)}
            aria-label="Target folder"
            className="h-10 rounded-[9px] border border-neutral-border bg-pure-white px-3 text-[13px] font-medium text-deep-charcoal"
          >
            <option value="Exercise Videos">Exercise Videos</option>
            <option value="Recipe Photos">Recipe Photos</option>
            <option value="Stylized Figures">Stylized Figures</option>
            <option value="Brand Assets">Brand Assets</option>
          </select>

          <label className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[9px] bg-burgundy px-4 text-[13px] font-semibold text-pure-white hover:bg-burgundy-hover">
            <UploadCloud className="h-4 w-4" />
            {uploadProgress !== null
              ? `Uploading ${uploadProgress}%...`
              : "Upload File"}
            <input
              type="file"
              accept="image/*,video/*"
              disabled={uploadProgress !== null}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleDirectUpload(file);
                e.target.value = "";
              }}
              className="sr-only"
            />
          </label>
        </div>
      </section>

      {uploadProgress !== null && (
        <div className="h-2 w-full overflow-hidden rounded-full bg-soft-mist">
          <div
            style={{ width: `${uploadProgress}%` }}
            className="h-full rounded-full bg-burgundy transition-all duration-150"
          />
        </div>
      )}

      {uploadError && (
        <p className="rounded-xl bg-danger-soft px-4 py-3 text-[13px] font-medium text-danger">
          {uploadError}
        </p>
      )}

      {/* Folder Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {folders.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFolder(f)}
            className={`h-9 shrink-0 cursor-pointer rounded-full px-4 text-[12.5px] font-semibold ${
              folder === f
                ? "bg-burgundy text-pure-white"
                : "bg-soft-mist text-muted-sage hover:text-deep-charcoal"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Asset Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((asset) => (
          <div
            key={asset.id}
            className="flex flex-col justify-between overflow-hidden rounded-2xl border border-neutral-border bg-pure-white"
          >
            <div>
              <div className="relative aspect-video w-full bg-soft-mist">
                {asset.assetType === "video" ? (
                  <video
                    src={asset.url}
                    controls
                    playsInline
                    preload="metadata"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Image
                    src={asset.url}
                    alt={asset.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 360px"
                    className="object-cover"
                  />
                )}
              </div>
              <div className="p-4">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[1px] text-muted-sage">
                  {asset.assetType === "video" ? (
                    <Film className="h-3.5 w-3.5 text-burgundy" />
                  ) : (
                    <ImageIcon className="h-3.5 w-3.5 text-dark-forest" />
                  )}
                  {asset.folder} · {asset.sizeKb} KB
                </div>
                <h2 className="mt-1 text-[15px] font-semibold text-deep-charcoal">
                  {asset.title}
                </h2>
                <p className="mt-0.5 truncate font-mono text-[11.5px] text-muted-sage">
                  {asset.url}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-neutral-border px-4 py-2.5">
              <button
                type="button"
                onClick={() => copyUrl(asset.id, asset.url)}
                className="inline-flex cursor-pointer items-center gap-1.5 text-[12.5px] font-semibold text-deep-charcoal hover:text-burgundy"
              >
                {copiedId === asset.id ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-dark-forest" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" /> Copy URL
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => handleDelete(asset.id)}
                aria-label={`Remove ${asset.title}`}
                className="cursor-pointer text-muted-sage hover:text-danger"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Register Media Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-deep-charcoal/40 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-md rounded-2xl bg-pure-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-neutral-border pb-3">
              <h2 className="text-[18px] font-semibold text-deep-charcoal">
                Register Media Asset
              </h2>
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-sage"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleAdd} className="mt-4 flex flex-col gap-3.5">
              <label className="flex flex-col gap-1">
                <span className="text-[13px] font-semibold">Asset title</span>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="h-10 rounded-[9px] border border-neutral-border px-3 text-[14px]"
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="text-[13px] font-semibold">Type</span>
                  <select
                    value={assetType}
                    onChange={(e) =>
                      setAssetType(e.target.value as "video" | "image")
                    }
                    className="h-10 rounded-[9px] border border-neutral-border bg-pure-white px-3 text-[13.5px]"
                  >
                    <option value="video">Video</option>
                    <option value="image">Image</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[13px] font-semibold">Folder</span>
                  <input
                    type="text"
                    required
                    value={newFolder}
                    onChange={(e) => setNewFolder(e.target.value)}
                    className="h-10 rounded-[9px] border border-neutral-border px-3 text-[13.5px]"
                  />
                </label>
              </div>
              <label className="flex flex-col gap-1">
                <span className="text-[13px] font-semibold">
                  Asset URL (R2 or public path)
                </span>
                <input
                  type="text"
                  required
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://... or /videos/training/..."
                  className="h-10 rounded-[9px] border border-neutral-border px-3 text-[13.5px]"
                />
              </label>
              <div className="mt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="h-10 rounded-[9px] border border-neutral-border px-4 text-[13px] font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="h-10 rounded-[9px] bg-burgundy px-5 text-[13px] font-semibold text-pure-white"
                >
                  {saving ? "Saving..." : "Save Asset"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
