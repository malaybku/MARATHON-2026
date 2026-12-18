"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { CalendarDays, Clock, MapPin, Flag, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";

interface HeroProps {
  eventName: string;
  organizer: string;
  eventDate: string | null;
  reportingTime: string | null;
  startingPoint: string | null;
  categories: string[];
}

function FloatingParticles() {
  const particles = Array.from({ length: 18 }, (_, i) => ({
    left: `${(i * 53) % 100}%`,
    delay: `${(i % 6) * 0.9}s`,
    duration: `${6 + (i % 5)}s`,
    size: 4 + (i % 4) * 2,
  }));
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {particles.map((p, i) => (
        <span
          key={i}
          className="absolute rounded-full bg-white/20 animate-float-slow"
          style={{
            left: p.left,
            bottom: "-20px",
            width: p.size,
            height: p.size,
            animationDelay: p.delay,
            animationDuration: p.duration,
          }}
        />
      ))}
    </div>
  );
}

function AnimatedRunner() {
  return (
    <motion.svg
      width="120"
      height="60"
      viewBox="0 0 120 60"
      className="absolute bottom-6 right-6 opacity-80 sm:right-16"
      initial={{ x: -60, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 1.4, delay: 1 }}
      aria-hidden
    >
      <circle cx="20" cy="18" r="6" fill="#fff" />
      <path
        d="M20 24 L14 40 L22 38 L30 44"
        stroke="#E31E24"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
      <path d="M20 26 L10 34 M20 26 L30 32" stroke="#62C52B" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      <circle cx="58" cy="18" r="6" fill="#fff" />
      <path
        d="M58 24 L52 40 L60 38 L68 44"
        stroke="#62C52B"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
      <path d="M58 26 L48 34 M58 26 L68 32" stroke="#E31E24" strokeWidth="3.5" strokeLinecap="round" fill="none" />
    </motion.svg>
  );
}

export function Hero({
  eventName,
  organizer,
  eventDate,
  reportingTime,
  startingPoint,
  categories,
}: HeroProps) {
  return (
    <section className="hero-gradient relative flex min-h-screen items-center overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-15"
        style={{
          backgroundImage:
            "url(https://images.unsplash.com/photo-1552674605-db6ffd4facb5?q=80&w=2070&auto=format&fit=crop)",
        }}
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#101828] to-transparent" />
      <FloatingParticles />
      <AnimatedRunner />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-24 pt-28 sm:px-6">
        <div className="flex flex-col items-start gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="mb-6 inline-flex items-center gap-3 rounded-full glass px-4 py-1.5"
            >
              <Image
                src="/logo/logo.jpg"
                alt="BMW Group logo"
                width={26}
                height={26}
                className="rounded-full bg-white p-0.5"
              />
              <span className="text-xs font-semibold uppercase tracking-widest text-white/85">
                {organizer}
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.15 }}
              className="font-display text-5xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-7xl"
            >
              <span className="text-shimmer">{eventName}</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="mt-4 max-w-xl text-lg text-white/80 sm:text-xl"
            >
              Run for Fitness. Run for Unity. Run for Bankura.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.45 }}
              className="mt-8 flex flex-wrap gap-4"
            >
              <Link href="/registration">
                <Button size="lg" className="text-base shadow-lg shadow-brand-red/30">
                  REGISTER NOW
                </Button>
              </Link>
              <Link href="/route">
                <Button size="lg" variant="outline" className="border-white/25 bg-white/10 text-white hover:bg-white/20">
                  EXPLORE ROUTE
                </Button>
              </Link>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="grid w-full max-w-md grid-cols-2 gap-3"
          >
            {[
              { icon: CalendarDays, label: "Event Date", value: eventDate ?? "To be announced" },
              { icon: Clock, label: "Reporting Time", value: reportingTime ?? "To be announced" },
              { icon: MapPin, label: "Starting Point", value: startingPoint ?? "Bankura Zilla Parishad Auditorium" },
              {
                icon: Flag,
                label: "Race Categories",
                value: categories.length ? categories.join(" · ") : "To be announced",
              },
            ].map((item) => (
              <div key={item.label} className="glass rounded-2xl p-4">
                <item.icon className="h-5 w-5 text-brand-green" />
                <p className="mt-2 text-[10px] font-semibold uppercase tracking-wider text-white/60">
                  {item.label}
                </p>
                <p className="mt-0.5 text-sm font-medium text-white">{item.value}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      <motion.div
        className="absolute inset-x-0 bottom-4 flex justify-center"
        animate={{ y: [0, 8, 0] }}
        transition={{ repeat: Infinity, duration: 1.8 }}
      >
        <ChevronDown className="h-6 w-6 text-white/50" />
      </motion.div>
    </section>
  );
}
