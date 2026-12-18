import type { Metadata } from "next";
import Image from "next/image";
import { createAdminClient } from "@/lib/supabase/admin";
import type { GalleryImage } from "@/types/database";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Photo gallery of MARATHON-2026 and BANKURA MORNING WALKERS GROUP events.",
};

const PLACEHOLDERS = [
  { url: "https://images.unsplash.com/photo-1571008887538-b36bb32f4571?q=80&w=1200&auto=format&fit=crop", title: "Morning Run" },
  { url: "https://images.unsplash.com/photo-1552674605-db6ffd4facb5?q=80&w=1200&auto=format&fit=crop", title: "Marathon Start" },
  { url: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?q=80&w=1200&auto=format&fit=crop", title: "Finish Line" },
  { url: "https://images.unsplash.com/photo-1502904550040-7534597429ae?q=80&w=1200&auto=format&fit=crop", title: "Runner Community" },
  { url: "https://images.unsplash.com/photo-1486218119243-13883505764c?q=80&w=1200&auto=format&fit=crop", title: "Race Day" },
  { url: "https://images.unsplash.com/photo-1594737625785-a6cbdabd333c?q=80&w=1200&auto=format&fit=crop", title: "Training" },
];

function masonryHeights(i: number) {
  return ["h-64", "h-80", "h-56", "h-72", "h-60", "h-80"][i % 6];
}

export default async function GalleryPage() {
  const admin = createAdminClient();
  const { data } = await admin.from("gallery_images").select("*").order("sort_order");
  const images = (data as GalleryImage[]) ?? [];

  return (
    <div className="pt-16">
      <section className="hero-gradient py-14 text-center">
        <h1 className="font-display text-4xl font-bold text-white">Gallery</h1>
        <p className="mt-3 text-white/70">Moments from our events and morning walks</p>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        {images.length > 0 ? (
          <div className="columns-2 gap-4 md:columns-3 lg:columns-4 [&>*]:mb-4">
            {images.map((img) => (
              <div key={img.id} className="group relative overflow-hidden rounded-2xl">
                <Image
                  src={img.image_path}
                  alt={img.title ?? "Gallery image"}
                  width={600}
                  height={450}
                  className="w-full object-cover transition duration-300 group-hover:scale-105"
                />
                {img.title && (
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3 text-sm font-medium text-white">
                    {img.title}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <>
            <p className="mb-6 text-sm text-brand-navy/55">
              Official photographs will be published here after the event. Preview images:
            </p>
            <div className="columns-2 gap-4 md:columns-3 lg:columns-4 [&>*]:mb-4">
              {PLACEHOLDERS.map((img, i) => (
                <div key={img.url} className="group relative overflow-hidden rounded-2xl">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.url}
                    alt={img.title}
                    className={`w-full rounded-2xl object-cover transition duration-300 group-hover:scale-105 ${masonryHeights(i)}`}
                    loading="lazy"
                  />
                  <div className="absolute inset-x-0 bottom-0 rounded-b-2xl bg-gradient-to-t from-black/70 to-transparent p-3 text-sm font-medium text-white">
                    {img.title}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
