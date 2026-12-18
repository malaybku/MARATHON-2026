"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

function pad(n: number) {
  return String(n).padStart(2, "0");
}

export function Countdown({ eventDate }: { eventDate: string | null }) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  if (!eventDate) {
    return (
      <p className="text-center text-sm text-white/60">
        Countdown begins once the official event date is announced.
      </p>
    );
  }

  const target = new Date(eventDate + "T06:00:00+05:30").getTime();
  const diff = now === null ? null : target - now;

  if (diff !== null && diff <= 0) {
    return <p className="text-center text-lg font-semibold text-brand-green">The race is on — see you at the start line!</p>;
  }

  const days = diff === null ? 0 : Math.floor(diff / 86400000);
  const hours = diff === null ? 0 : Math.floor((diff % 86400000) / 3600000);
  const minutes = diff === null ? 0 : Math.floor((diff % 3600000) / 60000);
  const seconds = diff === null ? 0 : Math.floor((diff % 60000) / 1000);

  const items = [
    { label: "Days", value: pad(days) },
    { label: "Hours", value: pad(hours) },
    { label: "Minutes", value: pad(minutes) },
    { label: "Seconds", value: pad(seconds) },
  ];

  return (
    <div className="flex items-center justify-center gap-3 sm:gap-6">
      {items.map((item, i) => (
        <motion.div
          key={item.label}
          initial={{ opacity: 0, scale: 0.85 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.08 }}
          className="glass w-20 rounded-2xl px-2 py-4 text-center sm:w-28 sm:py-6"
        >
          <p className="font-display text-3xl font-extrabold tabular-nums text-white sm:text-4xl">
            {now === null ? "--" : item.value}
          </p>
          <p className="mt-1 text-[10px] font-semibold uppercase tracking-widest text-brand-green sm:text-xs">
            {item.label}
          </p>
        </motion.div>
      ))}
    </div>
  );
}
