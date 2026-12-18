import Link from "next/link";
import { redirect } from "next/navigation";
import Image from "next/image";
import { LogOut, LayoutDashboard, Users, CreditCard, Settings, Images, FileBarChart, ExternalLink } from "lucide-react";
import { requireProfile, ROLE_LABELS } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import type { AdminRole } from "@/types/database";

const NAV: { href: string; label: string; icon: typeof LayoutDashboard; roles: AdminRole[] }[] = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["super_admin", "event_manager", "registration_operator"] },
  { href: "/admin/participants", label: "Participants", icon: Users, roles: ["super_admin", "event_manager", "registration_operator"] },
  { href: "/admin/payments", label: "Payments", icon: CreditCard, roles: ["super_admin", "event_manager"] },
  { href: "/admin/reports", label: "Reports & Exports", icon: FileBarChart, roles: ["super_admin", "event_manager"] },
  { href: "/admin/gallery", label: "Gallery", icon: Images, roles: ["super_admin", "event_manager"] },
  { href: "/admin/settings", label: "Settings", icon: Settings, roles: ["super_admin", "event_manager"] },
];

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await requireProfile();
  const supabase = await createClient();

  async function logout() {
    "use server";
    const supabase = await createClient();
    await supabase.auth.signOut();
    redirect("/admin/login");
  }

  const items = NAV.filter((n) => n.roles.includes(profile.role));

  return (
    <div className="flex min-h-screen bg-[#f6f7fb]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col bg-brand-navy px-4 py-6 lg:flex">
        <Link href="/admin/dashboard" className="flex items-center gap-3 px-2">
          <Image src="/logo/logo.jpg" alt="Logo" width={40} height={40} className="rounded-full bg-white p-0.5" />
          <div>
            <p className="font-display text-sm font-bold text-white">MARATHON-2026</p>
            <p className="text-[10px] uppercase tracking-wider text-brand-green">Admin Console</p>
          </div>
        </Link>
        <nav className="mt-8 flex-1 space-y-1">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-white/75 transition hover:bg-white/10 hover:text-white"
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          ))}
        </nav>
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-white/50 hover:text-white"
        >
          <ExternalLink className="h-3.5 w-3.5" /> View public site
        </Link>
      </aside>

      <div className="flex-1 lg:pl-60">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-brand-navy/10 bg-white/90 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-2 overflow-x-auto lg:hidden">
            {items.map((item) => (
              <Link key={item.href} href={item.href} className="rounded-md p-2 text-brand-navy/60 hover:bg-brand-navy/5">
                <item.icon className="h-4 w-4" />
              </Link>
            ))}
          </div>
          <div className="ml-auto flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-semibold">{profile.full_name || profile.email}</p>
              <p className="text-[10px] uppercase tracking-wider text-brand-navy/50">
                {ROLE_LABELS[profile.role]}
              </p>
            </div>
            <form action={logout}>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg border border-brand-navy/15 px-3 py-1.5 text-xs font-semibold hover:bg-brand-navy/5"
              >
                <LogOut className="h-3.5 w-3.5" /> Logout
              </button>
            </form>
          </div>
        </header>
        <main className="p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
