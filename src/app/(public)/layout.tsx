import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { getActiveEvent } from "@/lib/services/event";

export const dynamic = "force-dynamic";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const event = await getActiveEvent();
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar eventName={event?.event_name ?? "MARATHON-2026"} />
      <main className="flex-1">{children}</main>
      <Footer eventName={event?.event_name ?? "MARATHON-2026"} />
    </div>
  );
}
