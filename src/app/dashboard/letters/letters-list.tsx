"use client";
import { forwardRef, useMemo, useState } from "react";
import Link from "next/link";
import { useUser } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, EyeOff, PenLine, Search, Sparkles, SquareArrowOutUpRight } from "lucide-react";
import { api } from "../../../../convex/_generated/api";
import type { Doc } from "../../../../convex/_generated/dataModel";
import { cn, formatDate } from "@/lib/utils";
import NewLetterDialog from "./create-letter";
import LetterReplies, { RepliesToggle } from "./letter-replies";
import LetterQr from "./letter-qr";
import { copyShareLink } from "./letter-utils";

const EASE = [0.22, 1, 0.36, 1] as const;

const FILTERS = [
  { id: "all", label: "All" },
  { id: "replies", label: "Has replies" },
  { id: "open", label: "Replies on" },
] as const;
type FilterId = (typeof FILTERS)[number]["id"];

export default function LettersList() {
  const { user } = useUser();
  const letters = useQuery(api.letters.getLetters, user ? { user_id: user.id } : "skip");
  const counts = useQuery(api.letters.getReplyCounts);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FilterId>("all");

  const visible = useMemo(() => {
    if (!letters) return undefined;
    const q = query.trim().toLowerCase();
    return [...letters]
      .sort((a, b) => b._creationTime - a._creationTime)
      .filter((l) => !q || l.title.toLowerCase().includes(q) || l.text.toLowerCase().includes(q))
      .filter((l) =>
        filter === "replies"
          ? (counts?.byLetter[l.letter_id] ?? 0) > 0
          : filter === "open"
            ? l.allow_replies === true
            : true,
      );
  }, [letters, counts, query, filter]);

  const total = letters?.length ?? 0;

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Letters</h1>
          <p className="text-sm text-ink-soft">
            {letters === undefined
              ? "Gathering your letters…"
              : `${total} ${total === 1 ? "letter" : "letters"} · ${counts?.total ?? 0} ${counts?.total === 1 ? "reply" : "replies"}`}
          </p>
        </div>
        <NewLetterDialog>
          <button
            type="button"
            className="hidden h-11 items-center gap-2 rounded-xl bg-ink px-5 text-sm font-medium text-canvas shadow-sm transition-transform hover:-translate-y-px md:flex"
          >
            <PenLine className="h-4 w-4" />
            New letter
          </button>
        </NewLetterDialog>
      </header>

      {total > 0 && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div role="tablist" aria-label="Filter letters" className="flex gap-1 self-start rounded-xl bg-sunk p-1">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                role="tab"
                type="button"
                aria-selected={filter === f.id}
                onClick={() => setFilter(f.id)}
                className={cn(
                  "relative h-9 rounded-lg px-3.5 text-sm font-medium transition-colors",
                  filter === f.id ? "text-ink" : "text-ink-soft hover:text-ink",
                )}
              >
                {filter === f.id && (
                  <motion.span
                    layoutId="letters-filter"
                    className="absolute inset-0 rounded-lg bg-paper shadow-sm"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                )}
                <span className="relative">{f.label}</span>
              </button>
            ))}
          </div>
          <label className="relative block sm:w-72">
            <span className="sr-only">Search letters</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search letters"
              className="h-11 w-full rounded-xl border border-line bg-paper pl-10 pr-3 text-base text-ink outline-none transition-shadow placeholder:text-ink-soft/70 focus:border-kraft focus:ring-4 focus:ring-kraft/15 sm:text-sm"
            />
          </label>
        </div>
      )}

      {visible === undefined ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-60 animate-pulse rounded-2xl bg-sunk" />
          ))}
        </div>
      ) : total === 0 ? (
        <EmptyLetters />
      ) : visible.length === 0 ? (
        <p className="py-16 text-center text-ink-soft">No letters match that.</p>
      ) : (
        <motion.ul layout className="grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence initial={false} mode="popLayout">
            {visible.map((letter, i) => (
              <LetterCard
                key={letter._id}
                letter={letter}
                replyCount={counts?.byLetter[letter.letter_id] ?? 0}
                index={i}
              />
            ))}
          </AnimatePresence>
        </motion.ul>
      )}
    </div>
  );
}

type LetterCardProps = { letter: Doc<"letters">; replyCount: number; index: number };

// forwardRef so AnimatePresence's popLayout can measure cards as they leave.
const LetterCard = forwardRef<HTMLLIElement, LetterCardProps>(function LetterCard(
  { letter, replyCount, index },
  ref,
) {
  const [copied, setCopied] = useState(false);
  const [repliesOpen, setRepliesOpen] = useState(false);

  const copy = async () => {
    if (await copyShareLink(letter.letter_id)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <motion.li
      ref={ref}
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0, transition: { delay: Math.min(index, 8) * 0.05, duration: 0.4, ease: EASE } }}
      exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.15 } }}
      className="group flex flex-col rounded-2xl border border-line bg-paper p-5 shadow-[0_1px_2px_rgba(43,33,24,0.05)] transition-[box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-12px_rgba(43,33,24,0.25)]"
    >
      <div className="flex flex-wrap items-center gap-2 text-xs text-ink-soft">
        <span>{formatDate(letter._creationTime)}</span>
        {letter.show_name === false && (
          <span className="flex items-center gap-1 rounded-full bg-sunk px-2 py-0.5">
            <EyeOff className="h-3 w-3" /> Unsigned
          </span>
        )}
        {letter.confetti && (
          <span className="flex items-center gap-1 rounded-full bg-kraft/15 px-2 py-0.5 text-[#8a5a32] dark:text-kraft">
            <Sparkles className="h-3 w-3" /> Confetti
          </span>
        )}
      </div>

      <h2 className="mt-3 line-clamp-2 break-words font-hand text-[28px] font-bold leading-[1.1] text-ink">
        {letter.title || "Untitled"}
      </h2>
      <p className="mt-2 line-clamp-3 whitespace-pre-line break-words text-sm leading-relaxed text-ink-soft">
        {letter.text}
      </p>

      <div className="mt-5 flex items-center gap-2 border-t border-line/70 pt-4">
        {replyCount > 0 ? (
          <RepliesToggle count={replyCount} open={repliesOpen} onToggle={() => setRepliesOpen((o) => !o)} />
        ) : (
          <span className="text-xs text-ink-soft">
            {letter.allow_replies ? "No replies yet" : "Replies off"}
          </span>
        )}
        <div className="ml-auto flex items-center gap-1">
          <LetterQr letterId={letter.letter_id} title={letter.title} />
          <button
            type="button"
            onClick={copy}
            aria-label={copied ? "Link copied" : "Copy share link"}
            title="Copy share link"
            className="relative flex h-9 w-9 items-center justify-center rounded-lg text-ink-soft transition-colors hover:bg-sunk hover:text-ink"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={copied ? "done" : "copy"}
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.5, opacity: 0 }}
                transition={{ duration: 0.15 }}
              >
                {copied ? <Check className="h-4 w-4 text-seal" /> : <Copy className="h-4 w-4" />}
              </motion.span>
            </AnimatePresence>
          </button>
          <Link
            href={`/share/${letter.letter_id}`}
            target="_blank"
            aria-label="Open the letter as your reader sees it"
            title="Open as reader"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-soft transition-colors hover:bg-sunk hover:text-ink"
          >
            <SquareArrowOutUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <LetterReplies letterId={letter.letter_id} open={repliesOpen && replyCount > 0} />
    </motion.li>
  );
});

export function EmptyLetters() {
  return (
    <div className="flex flex-col items-center gap-5 rounded-2xl border border-dashed border-line px-6 py-16 text-center">
      <MiniEnvelope />
      <div className="flex flex-col gap-1">
        <p className="text-lg font-semibold">No letters yet</p>
        <p className="max-w-xs text-sm text-ink-soft">
          Write your first one — you&apos;ll get a link that opens like a real envelope.
        </p>
      </div>
      <NewLetterDialog>
        <button
          type="button"
          className="flex h-11 items-center gap-2 rounded-xl bg-ink px-5 text-sm font-medium text-canvas"
        >
          <PenLine className="h-4 w-4" />
          Write a letter
        </button>
      </NewLetterDialog>
    </div>
  );
}

export function MiniEnvelope({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn("relative h-20 w-28", className)}>
      <div className="absolute inset-0 rounded-md bg-[#E6CFA9] shadow-[0_10px_24px_-8px_rgba(91,70,51,0.45)]" />
      <div className="absolute inset-x-0 top-0 h-[58%] rounded-t-md bg-[#D9BA88] [clip-path:polygon(0_0,100%_0,50%_100%)]" />
      <div className="absolute left-1/2 top-[58%] h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#8E2C2C] shadow-[0_2px_6px_rgba(60,20,20,0.35)]" />
    </div>
  );
}
