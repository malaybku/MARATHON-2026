"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Loader2, Trash2, UploadCloud } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { uploadGalleryImage, deleteGalleryImage } from "@/lib/admin/actions";
import type { GalleryImage } from "@/types/database";

export function GalleryManager({
  eventId,
  initialImages,
}: {
  eventId: string;
  initialImages: GalleryImage[];
}) {
  const router = useRouter();
  const [images, setImages] = useState(initialImages);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("event");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function upload(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!file) return setError("Choose an image to upload.");
    setBusy(true);
    const res = await uploadGalleryImage({ eventId, file, title, category });
    if (res.error) setError(res.error);
    else {
      setFile(null);
      setTitle("");
      router.refresh();
    }
    setBusy(false);
  }

  return (
    <div className="space-y-6">
      <form onSubmit={upload} className="flex flex-wrap items-end gap-3 rounded-2xl border border-brand-navy/10 bg-white p-4 shadow-sm">
        <div>
          <label className="mb-1 block text-xs font-medium text-brand-navy/60">Title</label>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Flag Off" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-brand-navy/60">Category</label>
          <Input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="event / race-day / volunteers" />
        </div>
        <div>
          <label className="mb-1 flex items-center gap-1.5 text-xs font-medium text-brand-navy/60">
            <UploadCloud className="h-3.5 w-3.5" /> Image (JPG/PNG, max 10 MB)
          </label>
          <Input type="file" accept="image/jpeg,image/png" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        </div>
        <Button type="submit" disabled={busy}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Upload"}
        </Button>
        {error && <p className="w-full text-sm font-medium text-red-600">{error}</p>}
      </form>

      {images.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-brand-navy/20 p-10 text-center text-sm text-brand-navy/50">
          No gallery images uploaded yet.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {images.map((img) => (
            <div key={img.id} className="group relative overflow-hidden rounded-xl border border-brand-navy/10">
              <Image
                src={img.image_path}
                alt={img.title ?? "Gallery image"}
                width={400}
                height={300}
                className="h-40 w-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/70 to-transparent p-2">
                <span className="truncate text-xs font-medium text-white">{img.title ?? img.category}</span>
                <button
                  type="button"
                  aria-label="Delete image"
                  className="rounded-md bg-red-600/90 p-1.5 text-white opacity-0 transition group-hover:opacity-100"
                  onClick={async () => {
                    await deleteGalleryImage(img.id);
                    setImages((prev) => prev.filter((i) => i.id !== img.id));
                    router.refresh();
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
