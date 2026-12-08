"use client";

import Link from "next/link";
import { Button } from "antd";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CheckSquare,
  Columns3,
  FolderKanban,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { BrandMark } from "@/components/ui/brand-mark";

const features = [
  {
    icon: FolderKanban,
    title: "Projects to subtasks",
    text: "Break work the Jira way — projects flow into tasks and checklists.",
  },
  {
    icon: Columns3,
    title: "Boards that move",
    text: "Trello-style columns with drag status sync and archive restore.",
  },
  {
    icon: ShieldCheck,
    title: "Roles that gate",
    text: "Admin, PM, Scrum Master, Lead, QA, Developer, and Client.",
  },
];

const previewCards = [
  { label: "Projects", value: "12", icon: FolderKanban },
  { label: "Open tasks", value: "38", icon: CheckSquare },
  { label: "Boards", value: "6", icon: Columns3 },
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

      <section className="relative mx-auto grid max-w-6xl items-center gap-10 px-6 pb-20 pt-8 lg:grid-cols-[1.1fr_0.9fr] lg:pt-14">
        <div>
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 inline-flex items-center gap-2 rounded-full border border-brand-100 bg-white px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-brand-700"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Lean work OS
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="font-display text-5xl leading-[1.05] tracking-tight text-ink-900 md:text-6xl"
          >
            lottae
            <span className="text-brand-500">.</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mt-5 max-w-xl text-lg text-ink-500"
          >
            Plan projects, move boards, run sprints, and control roles — a calm,
            light workspace built for assignment demos and real delivery flow.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.16 }}
            className="mt-8 flex flex-wrap gap-3"
          >
            <Link href="/sign-up">
              <Button
                type="primary"
                size="large"
                icon={<ArrowRight className="h-4 w-4" />}
              >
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

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12 }}
          className="rounded-[1.75rem] border border-brand-100 bg-white p-6 shadow-panel"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-400">
            Workspace preview
          </p>
          <h2 className="mt-2 font-display text-3xl text-ink-900">
            Everything in one calm flow
          </h2>
          <div className="mt-6 grid gap-3">
            {previewCards.map((card) => (
              <div
                key={card.label}
                className="flex items-center justify-between rounded-2xl border border-brand-50 bg-brand-50/60 px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-brand-600 shadow-sm">
                    <card.icon className="h-4 w-4" />
                  </div>
                  <span className="text-sm font-medium text-ink-700">
                    {card.label}
                  </span>
                </div>
                <span className="font-display text-2xl text-ink-900">
                  {card.value}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      <section className="border-t border-brand-100/70 bg-white/70 py-16">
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
