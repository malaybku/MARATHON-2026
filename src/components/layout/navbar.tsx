"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, X, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Marathon" },
  { href: "/route", label: "Route Map" },
  { href: "/registration", label: "Registration" },
  { href: "/gallery", label: "Gallery" },
  { href: "/contact", label: "Contact" },
];

export function Navbar({ eventName }: { eventName: string }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled
          ? "bg-brand-navy/90 shadow-glass backdrop-blur-md"
          : "bg-transparent"
      )}
    >
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-3">
          <Image
            src="/logo/logo.jpg"
            alt="BANKURA MORNING WALKERS GROUP logo"
            width={44}
            height={44}
            className="rounded-full bg-white p-0.5"
            priority
          />
          <span className="hidden flex-col leading-tight sm:flex">
            <span className="font-display text-sm font-bold text-white">{eventName}</span>
            <span className="text-[10px] font-medium uppercase tracking-wider text-brand-green">
              Bankura Morning Walkers&rsquo; Group
            </span>
          </span>
        </Link>

        <div className="hidden items-center gap-1 lg:flex">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={cn(
                "rounded-md px-3 py-2 text-sm font-medium text-white/85 transition hover:bg-white/10 hover:text-white",
                pathname === l.href && "bg-white/10 text-white"
              )}
            >
              {l.label}
            </Link>
          ))}
          <Link
            href="/admin/login"
            className="flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium text-white/60 transition hover:text-white"
          >
            <Lock className="h-3.5 w-3.5" /> Admin
          </Link>
          <Link href="/registration" className="ml-2">
            <Button className="animate-pulse hover:animate-none" size="sm">
              REGISTER NOW
            </Button>
          </Link>
        </div>

        <button
          className="rounded-md p-2 text-white lg:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      {open && (
        <div className="border-t border-white/10 bg-brand-navy/95 px-4 pb-4 pt-2 backdrop-blur-md lg:hidden">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="block rounded-md px-3 py-2.5 text-sm font-medium text-white/90 hover:bg-white/10"
            >
              {l.label}
            </Link>
          ))}
          <Link href="/admin/login" className="block rounded-md px-3 py-2.5 text-sm font-medium text-white/60">
            Admin Login
          </Link>
          <Link href="/registration" className="mt-2 block">
            <Button className="w-full">REGISTER NOW</Button>
          </Link>
        </div>
      )}
    </header>
  );
}
