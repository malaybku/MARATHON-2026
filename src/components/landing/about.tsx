"use client";

import { motion } from "framer-motion";
import { HeartHandshake, Trophy, Users, ClipboardCheck, Medal } from "lucide-react";

const HIGHLIGHTS = [
  { icon: Users, title: "Run for Health", desc: "Embrace a fitter lifestyle with Bankura's flagship community run." },
  { icon: HeartHandshake, title: "Unity & Community", desc: "One route, one heartbeat — the whole town runs together." },
  { icon: Trophy, title: "Bankura's Sporting Spirit", desc: "Showcasing the athletic energy of Bankura on a big stage." },
  { icon: ClipboardCheck, title: "Professional Event Management", desc: "Timed routes, safety support and organised logistics." },
  { icon: Medal, title: "Participant Recognition", desc: "BIBs, certificates and finisher recognition for every runner." },
];

export function About({ aboutText }: { aboutText: string }) {
  return (
    <section id="about" className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="font-display text-3xl font-bold sm:text-4xl"
      >
        About <span className="text-brand-red">MARATHON-2026</span>
      </motion.h2>
      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <motion.p
          initial={{ opacity: 0, x: -24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="font-bengali rounded-2xl border border-brand-navy/10 bg-white p-6 text-lg leading-relaxed shadow-sm"
        >
          {aboutText}
        </motion.p>
        <div className="grid gap-4 sm:grid-cols-2">
          {HIGHLIGHTS.map((h, i) => (
            <motion.div
              key={h.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08, duration: 0.5 }}
              className="group rounded-2xl border border-brand-navy/10 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="inline-flex rounded-xl bg-brand-blue/10 p-2.5 text-brand-blue transition group-hover:bg-brand-red/10 group-hover:text-brand-red">
                <h.icon className="h-5 w-5" />
              </div>
              <p className="mt-3 font-display font-semibold">{h.title}</p>
              <p className="mt-1 text-sm text-brand-navy/60">{h.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
