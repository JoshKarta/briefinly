"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useUser } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { motion, type Variants } from "framer-motion";
import { ArrowRight, Copy, Inbox, Mail, MessageCircle, PenLine } from "lucide-react";
import { api } from "../../../convex/_generated/api";
import { formatDate } from "@/lib/utils";
import NewLetterDialog from "./letters/create-letter";
import { EmptyLetters, MiniEnvelope } from "./letters/letters-list";
import { copyShareLink, greetingFor } from "./letters/letter-utils";

const EASE = [0.22, 1, 0.36, 1] as const;
const stagger: Variants = { show: { transition: { staggerChildren: 0.07 } } };
const rise: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
};

export default function DashboardPage() {
  const { user } = useUser();
  const letters = useQuery(api.letters.getLetters, user ? { user_id: user.id } : "skip");
  const counts = useQuery(api.letters.getReplyCounts);

  // Time-of-day greeting is computed on the client so it uses the reader's clock.
  const [today, setToday] = useState<Date | null>(null);
  useEffect(() => setToday(new Date()), []);

  const name = user?.firstName ?? user?.username ?? "";
  const recent = letters ? [...letters].sort((a, b) => b._creationTime - a._creationTime).slice(0, 5) : undefined;

  const stats = [
    { label: "Letters written", value: letters?.length, icon: Mail },
    { label: "Replies received", value: counts?.total, icon: MessageCircle },
    { label: "Open to replies", value: letters?.filter((l) => l.allow_replies).length, icon: Inbox },
  ];

  return (
    <motion.div className="flex flex-col gap-10" variants={stagger} initial="hidden" animate="show">
      <motion.header variants={rise} className="flex flex-col gap-1">
        <p className="text-sm text-ink-soft">
          {today
            ? today.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })
            : " "}
        </p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          {today ? greetingFor(today) : "Hello"}
          {name ? `, ${name}` : ""}
        </h1>
      </motion.header>

      {/* Write CTA */}
      <motion.section
        variants={rise}
        className="relative overflow-hidden rounded-3xl bg-[#2B2118] px-6 py-8 text-[#F4EDE2] dark:bg-sunk dark:ring-1 dark:ring-line sm:px-10 sm:py-10"
      >
        <div className="relative z-10 flex max-w-md flex-col gap-4">
          <p className="font-hand text-[34px] font-bold leading-none text-[#D4A373] sm:text-[40px]">Dear someone,</p>
          <p className="text-[15px] leading-relaxed text-[#F4EDE2]/80">
            Somebody&apos;s day could use a letter. Write it here and share a link that opens like a real envelope.
          </p>
          <NewLetterDialog>
            <button
              type="button"
              className="mt-1 flex h-11 w-fit items-center gap-2 rounded-xl bg-[#F4EDE2] px-5 text-sm font-medium text-[#2B2118] transition-transform hover:-translate-y-px"
            >
              <PenLine className="h-4 w-4" />
              Write a letter
            </button>
          </NewLetterDialog>
        </div>
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute -right-4 bottom-6 hidden sm:block"
          initial={{ rotate: 8, y: 20, opacity: 0 }}
          animate={{ rotate: -6, y: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 60, damping: 14, delay: 0.35 }}
        >
          <MiniEnvelope className="h-36 w-52" />
        </motion.div>
      </motion.section>

      {/* Stats */}
      <motion.section variants={rise} aria-label="Overview" className="grid gap-4 sm:grid-cols-3">
        {stats.map(({ label, value, icon: Icon }) => (
          <div key={label} className="flex items-center gap-4 rounded-2xl border border-line bg-paper p-5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sunk text-ink">
              <Icon className="h-5 w-5" strokeWidth={1.8} />
            </div>
            <div>
              <p className="text-2xl font-semibold tabular-nums">
                {value === undefined ? <span className="inline-block h-7 w-8 animate-pulse rounded bg-sunk align-middle" /> : value}
              </p>
              <p className="text-sm text-ink-soft">{label}</p>
            </div>
          </div>
        ))}
      </motion.section>

      {/* Recent letters */}
      <motion.section variants={rise} className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Recent letters</h2>
          {recent && recent.length > 0 && (
            <Link
              href="/dashboard/letters"
              className="group flex items-center gap-1 text-sm font-medium text-ink-soft hover:text-ink"
            >
              View all
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          )}
        </div>

        {recent === undefined ? (
          <div className="h-48 animate-pulse rounded-2xl bg-sunk" />
        ) : recent.length === 0 ? (
          <EmptyLetters />
        ) : (
          <ul className="divide-y divide-line/70 overflow-hidden rounded-2xl border border-line bg-paper">
            {recent.map((letter) => {
              const replies = counts?.byLetter[letter.letter_id] ?? 0;
              return (
                <li key={letter._id} className="flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-sunk/40 sm:px-5">
                  <div
                    aria-hidden="true"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-seal font-hand text-xl font-bold text-paper"
                  >
                    {(letter.title || "?").replace(/^dear\s+/i, "").charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{letter.title || "Untitled"}</p>
                    <p className="truncate text-sm text-ink-soft">{letter.text}</p>
                  </div>
                  <div className="hidden shrink-0 flex-col items-end gap-1 sm:flex">
                    <span className="text-xs text-ink-soft">{formatDate(letter._creationTime)}</span>
                    {replies > 0 && (
                      <span className="flex items-center gap-1 rounded-full bg-seal/10 px-2 py-0.5 text-xs font-medium text-seal">
                        <MessageCircle className="h-3 w-3" />
                        {replies}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => copyShareLink(letter.letter_id)}
                    aria-label={`Copy link to “${letter.title || "Untitled"}”`}
                    title="Copy share link"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-ink-soft transition-colors hover:bg-sunk hover:text-ink"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </motion.section>
    </motion.div>
  );
}
