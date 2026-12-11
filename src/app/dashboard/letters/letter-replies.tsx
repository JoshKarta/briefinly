"use client";
import { useQuery } from "convex/react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, MessageCircle } from "lucide-react";
import { api } from "../../../../convex/_generated/api";
import { formatDate } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;

export function RepliesToggle({
  count,
  open,
  onToggle,
}: {
  count: number;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      className="flex h-9 items-center gap-1.5 rounded-full bg-seal/10 px-3 text-xs font-medium text-seal transition-colors hover:bg-seal/15"
    >
      <MessageCircle className="h-3.5 w-3.5" />
      {count} {count === 1 ? "reply" : "replies"}
      <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.25 }}>
        <ChevronDown className="h-3.5 w-3.5" />
      </motion.span>
    </button>
  );
}

// The replies to one letter; only fetched while open.
export default function LetterReplies({ letterId, open }: { letterId: string; open: boolean }) {
  const replies = useQuery(api.letters.getReplies, open ? { letter_id: letterId } : "skip");

  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.3, ease: EASE }}
          className="overflow-hidden"
        >
          <ul className="flex flex-col gap-2 pt-3">
            {replies === undefined && (
              <li className="h-16 animate-pulse rounded-xl bg-sunk" />
            )}
            {replies?.map((reply, i) => (
              <motion.li
                key={reply._id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 * i + 0.08, ease: EASE }}
                className="rounded-xl bg-sunk/70 p-3"
              >
                <div className="mb-1 flex items-center justify-between gap-2 text-xs text-ink-soft">
                  <span className="font-medium text-ink">{reply.name || "Anonymous"}</span>
                  <span>{formatDate(reply._creationTime)}</span>
                </div>
                <p className="whitespace-pre-wrap break-words font-hand text-xl leading-snug text-ink">
                  {reply.text}
                </p>
              </motion.li>
            ))}
          </ul>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
