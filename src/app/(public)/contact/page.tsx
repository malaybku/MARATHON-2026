import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { getActiveEvent, getEventSettingsMap } from "@/lib/services/event";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact BANKURA MORNING WALKERS GROUP for MARATHON-2026 queries.",
};

export default async function ContactPage() {
  const event = await getActiveEvent();
  const settings = event ? await getEventSettingsMap(event.id) : {};
  const phone = typeof settings.contact_phone === "string" ? settings.contact_phone : "";
  const email = typeof settings.contact_email === "string" ? settings.contact_email : "";
  const address = typeof settings.contact_address === "string" ? settings.contact_address : "";

  return (
    <div className="pt-16">
      <section className="hero-gradient py-14 text-center">
        <h1 className="font-display text-4xl font-bold text-white">Contact Us</h1>
        <p className="mt-3 text-white/70">We&rsquo;re happy to help with your registration queries</p>
      </section>
      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <div className="grid gap-6 sm:grid-cols-3">
          <div className="rounded-2xl border border-brand-navy/10 bg-white p-6 text-center shadow-sm">
            <Phone className="mx-auto h-7 w-7 text-brand-red" />
            <p className="mt-3 font-semibold">Phone / WhatsApp</p>
            <p className="mt-1 text-sm text-brand-navy/60">{phone || "To be announced"}</p>
          </div>
          <div className="rounded-2xl border border-brand-navy/10 bg-white p-6 text-center shadow-sm">
            <Mail className="mx-auto h-7 w-7 text-brand-blue" />
            <p className="mt-3 font-semibold">Email</p>
            <p className="mt-1 break-all text-sm text-brand-navy/60">{email || "To be announced"}</p>
          </div>
          <div className="rounded-2xl border border-brand-navy/10 bg-white p-6 text-center shadow-sm">
            <MapPin className="mx-auto h-7 w-7 text-brand-green" />
            <p className="mt-3 font-semibold">Address</p>
            <p className="mt-1 text-sm text-brand-navy/60">{address || "Bankura, West Bengal, India"}</p>
          </div>
        </div>

        <div className="mt-10 overflow-hidden rounded-2xl border border-brand-navy/10 shadow-sm">
          <iframe
            title="Bankura location map"
            className="h-80 w-full"
            src="https://www.openstreetmap.org/export/embed.html?bbox=87.00%2C23.18%2C87.12%2C23.28&layer=mapnik&marker=23.2324%2C87.0762"
          />
        </div>
      </section>
    </div>
  );
}
