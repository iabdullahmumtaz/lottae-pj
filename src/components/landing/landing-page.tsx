"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Button } from "antd";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Boxes,
  ShieldCheck,
  Sparkles,
  Workflow,
} from "lucide-react";
import { BrandMark } from "@/components/ui/brand-mark";

const HeroScene = dynamic(
  () =>
    import("@/components/landing/hero-scene").then((m) => m.HeroScene),
  {
    ssr: false,
    loading: () => (
      <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-brand-100 via-brand-50 to-transparent" />
    ),
  }
);

const features = [
  {
    icon: Workflow,
    title: "Projects to subtasks",
    text: "Break work the Jira way — epics flow into tasks and checklists.",
  },
  {
    icon: Boxes,
    title: "Boards that move",
    text: "Trello-style columns with status sync and archive restore.",
  },
  {
    icon: ShieldCheck,
    title: "Roles that gate",
    text: "Admin, PM, Scrum Master, Lead, QA, Developer, and Client.",
  },
];

export function LandingPage() {
  return (
    <div className="min-h-screen bg-mesh-light text-ink-900">
      <header className="relative z-20 mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <BrandMark compact />
        <div className="flex items-center gap-2">
          <Link href="/sign-in">
            <Button type="text">Sign in</Button>
          </Link>
          <Link href="/sign-up">
            <Button type="primary">Get started</Button>
          </Link>
        </div>
      </header>

      <section className="relative mx-auto grid min-h-[78vh] max-w-6xl items-center gap-10 px-6 pb-16 pt-4 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="relative z-10">
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white/70 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-brand-700"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Assignment-ready work OS
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="font-display text-5xl leading-[1.05] tracking-tight text-ink-900 md:text-6xl lg:text-7xl"
          >
            lottae
            <span className="text-brand-600">.</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12 }}
            className="mt-5 max-w-xl text-lg text-ink-500"
          >
            Plan projects, move boards, run sprints, and control roles — a lean
            ClickUp-style workspace built for speed and presentation.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18 }}
            className="mt-8 flex flex-wrap gap-3"
          >
            <Link href="/sign-up">
              <Button type="primary" size="large" icon={<ArrowRight className="h-4 w-4" />}>
                Launch workspace
              </Button>
            </Link>
            <Link href="/sign-in">
              <Button size="large">Demo sign in</Button>
            </Link>
          </motion.div>
          <p className="mt-4 text-xs text-ink-400">
            Demo admin: Ayesha Khan · admin@lottae.app / demo1234
          </p>
        </div>

        <div className="relative h-[360px] overflow-hidden rounded-[2rem] border border-white/60 bg-gradient-to-br from-brand-700 via-brand-600 to-brand-800 shadow-soft md:h-[460px]">
          <HeroScene />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-brand-900/50 to-transparent p-6">
            <p className="text-sm font-medium text-white/90">
              Smooth 3D work graph — projects, people, and flow in motion.
            </p>
          </div>
        </div>
      </section>

      <section className="border-t border-brand-100/80 bg-white/50 py-16">
        <div className="mx-auto grid max-w-6xl gap-6 px-6 md:grid-cols-3">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.08 }}
              className="rounded-2xl border border-brand-100 bg-white p-6 shadow-panel"
            >
              <feature.icon className="mb-4 h-5 w-5 text-brand-600" />
              <h2 className="font-display text-2xl text-ink-900">
                {feature.title}
              </h2>
              <p className="mt-2 text-sm text-ink-500">{feature.text}</p>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
