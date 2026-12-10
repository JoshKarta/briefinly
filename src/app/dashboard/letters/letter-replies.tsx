"use client";
import { useQuery } from "convex/react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, MessageCircle } from "lucide-react";
import { useState } from "react";
import { api } from "../../../../convex/_generated/api";
import { formatDate } from "@/lib/utils";

// Footer of a letter card: its date, whether replies are on, and the replies
// themselves, which slide open when there are any.
export default function LetterReplies({
  letterId,
  createdAt,
  allowReplies,
}: {
  letterId: string;
  createdAt: number;
  allowReplies: boolean;
}) {
  const replies = useQuery(api.letters.getReplies, { letter_id: letterId });
  const [open, setOpen] = useState(false);
  const count = replies?.length ?? 0;

  return (
    <div className="flex w-full flex-col gap-2">
      <div className="flex items-center justify-between gap-2 text-xs text-neutral-400">
        <span>{formatDate(createdAt)}</span>
        {count > 0 ? (
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            className="flex items-center gap-1.5 rounded-full bg-[#d4a373]/15 px-3 py-1 font-medium text-[#8a5a32] transition-colors hover:bg-[#d4a373]/25 dark:text-[#e6c19c]"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            {count} {count === 1 ? "reply" : "replies"}
            <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.25 }}>
              <ChevronDown className="h-3.5 w-3.5" />
            </motion.span>
          </button>
        ) : (
          <span>{allowReplies ? "Replies on · none yet" : "Replies off"}</span>
        )}
      </div>

      <AnimatePresence initial={false}>
        {open && count > 0 && (
          <motion.ul
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col gap-2 overflow-hidden"
          >
            {replies!.map((reply, i) => (
              <motion.li
                key={reply._id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 * i + 0.1 }}
                className="rounded-md border border-neutral-200 bg-neutral-50 p-3 dark:border-neutral-700 dark:bg-neutral-800"
              >
                <div className="mb-1 flex items-center justify-between gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                  <span className="font-medium text-neutral-700 dark:text-zinc-200">
                    {reply.name || "Anonymous"}
                  </span>
                  <span>{formatDate(reply._creationTime)}</span>
                </div>
                <p className="whitespace-pre-wrap break-words text-sm text-neutral-700 dark:text-zinc-200">
                  {reply.text}
                </p>
              </motion.li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
