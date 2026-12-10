"use client";
import { AnimatePresence, motion, type Variants } from "framer-motion";
import Link from "next/link";
import { FormEvent, useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { SEAL_COLOR, formatLetterDate } from "./Envelope";

const EASE = [0.22, 1, 0.36, 1] as const;

export type SharedLetterData = {
  letter_id: string;
  title: string;
  text: string;
  sender_name: string | null;
  sent_at: number | null;
  allow_replies: boolean;
};

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.14, delayChildren: 0.45 } },
};

const line: Variants = {
  hidden: { opacity: 0, y: 10, filter: "blur(3px)" },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.6, ease: EASE },
  },
};

export default function Letter({
  letter,
  onReseal,
}: {
  letter: SharedLetterData;
  onReseal: () => void;
}) {
  const initial = letter.sender_name?.trim().charAt(0).toUpperCase() || null;
  const paragraphs = letter.text.split(/\n{2,}/);

  return (
    <section
      key="letter"
      aria-label="Your letter"
      className="mx-auto flex w-full max-w-[680px] flex-col gap-6 px-4 pb-16 pt-4 sm:px-6 sm:pt-8"
    >
      <motion.div
        className="flex items-center justify-between"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.4 }}
      >
        <button
          type="button"
          onClick={onReseal}
          className="flex h-11 items-center gap-2 rounded-full px-3 text-sm text-[#4A3A2C] transition-colors hover:bg-[#E6DBC9]"
        >
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
            <path d="M3 3v5h5" />
          </svg>
          Open it again
        </button>
        <p className="text-[13px] font-medium text-[#6E5A47]">
          {letter.sender_name ? `A letter from ${letter.sender_name}` : "A letter for you"}
        </p>
      </motion.div>

      <motion.article
        layoutId="paper"
        transition={{ layout: { duration: 0.75, ease: EASE } }}
        className="relative overflow-hidden rounded-md bg-[#FFFDF8] px-6 pb-8 pt-7 shadow-[0_20px_50px_rgba(91,70,51,0.2),0_1px_3px_rgba(91,70,51,0.12)] sm:px-14 sm:pb-12 sm:pt-12"
      >
        {/* Creases from being folded in the envelope; they fade as it flattens. */}
        {[33, 66].map((top) => (
          <motion.div
            key={top}
            aria-hidden="true"
            className="absolute inset-x-0 h-px bg-[#7A6553]"
            style={{ top: `${top}%` }}
            initial={{ opacity: 0.35 }}
            animate={{ opacity: 0.1 }}
            transition={{ duration: 1.2, delay: 0.6 }}
          />
        ))}

        <motion.div
          className="relative"
          variants={container}
          initial="hidden"
          animate="show"
        >
          <motion.div variants={line} className="flex items-start justify-between gap-4">
            <p className="pt-1 text-xs text-[#7A6553] sm:text-[13px]">
              {letter.sent_at !== null ? formatLetterDate(letter.sent_at, "long") : ""}
            </p>
            <div
              aria-hidden="true"
              className="flex h-9 w-9 shrink-0 -rotate-12 items-center justify-center rounded-full opacity-90 sm:h-11 sm:w-11"
              style={{ backgroundColor: SEAL_COLOR }}
            >
              {initial ? (
                <span className="[font-family:var(--font-hand)] text-xl font-bold leading-none text-[#FBEFE4] sm:text-2xl">
                  {initial}
                </span>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="#FBEFE4">
                  <path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.5 1.2 4.3 2.4.8-1.2 2.2-2.4 4.3-2.4 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z" />
                </svg>
              )}
            </div>
          </motion.div>

          <motion.h1
            variants={line}
            className="mt-2 break-words [font-family:var(--font-hand)] text-[36px] font-bold leading-[1.1] text-[#2B2118] sm:text-[46px]"
          >
            {letter.title || "Hello,"}
          </motion.h1>

          <div className="mt-4 flex flex-col gap-4">
            {paragraphs.map((paragraph, i) => (
              <motion.p
                key={i}
                variants={line}
                className="whitespace-pre-wrap break-words [font-family:var(--font-hand)] text-[23px] font-medium leading-[1.35] text-[#33281E] sm:text-[28px]"
              >
                {paragraph}
              </motion.p>
            ))}
          </div>

          {letter.sender_name && (
            <motion.p
              variants={line}
              className="mt-6 text-right [font-family:var(--font-hand)] text-[32px] font-bold leading-none sm:text-[40px]"
              style={{ color: SEAL_COLOR }}
            >
              {letter.sender_name}
            </motion.p>
          )}
        </motion.div>
      </motion.article>

      <motion.div
        className="flex flex-col gap-4"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.1 + paragraphs.length * 0.14, duration: 0.5, ease: EASE }}
      >
        {letter.allow_replies && (
          <ReplyBox letterId={letter.letter_id} senderName={letter.sender_name} />
        )}
        <Link
          href="/"
          className="flex h-12 items-center justify-center rounded-full border border-[#CDBBA2] text-sm font-medium text-[#4A3A2C] transition-colors hover:bg-[#E6DBC9]"
        >
          Send a letter of your own
        </Link>
      </motion.div>
    </section>
  );
}

function ReplyBox({
  letterId,
  senderName,
}: {
  letterId: string;
  senderName: string | null;
}) {
  const [state, setState] = useState<"closed" | "writing" | "sending" | "sent">("closed");
  const [error, setError] = useState<string | null>(null);
  const createReply = useMutation(api.letters.createReply);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const text = String(form.get("reply") ?? "").trim();
    if (!text) {
      setError("Write a few words first.");
      return;
    }
    setError(null);
    setState("sending");
    try {
      await createReply({
        letter_id: letterId,
        text,
        name: String(form.get("name") ?? "") || undefined,
      });
      setState("sent");
    } catch {
      setError("Your reply couldn't be sent. Please try again.");
      setState("writing");
    }
  };

  const who = senderName ?? "the sender";

  return (
    <motion.div
      layout
      transition={{ layout: { duration: 0.35, ease: EASE } }}
      className="overflow-hidden rounded-2xl border border-[#E2D5C2] bg-[#F8F2E9]"
    >
      <AnimatePresence mode="wait" initial={false}>
        {state === "closed" && (
          <motion.button
            key="closed"
            type="button"
            onClick={() => setState("writing")}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex h-14 w-full items-center justify-center gap-2 bg-[#2B2118] text-[15px] font-medium text-[#F4EDE2]"
          >
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
            </svg>
            Write back to {who}
          </motion.button>
        )}

        {(state === "writing" || state === "sending") && (
          <motion.form
            key="form"
            onSubmit={submit}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="flex flex-col gap-3 p-5 sm:p-6"
          >
            <h2 className="text-lg font-semibold text-[#2B2118]">Write back to {who}</h2>
            <label htmlFor="reply-name" className="text-[13px] text-[#6E5A47]">
              Your name (optional)
            </label>
            <input
              id="reply-name"
              name="name"
              maxLength={80}
              autoComplete="given-name"
              className="h-11 rounded-lg border border-[#D8C7AE] bg-[#FFFDF8] px-3 text-base text-[#2B2118] outline-none focus:border-[#B7794A] focus:ring-2 focus:ring-[#B7794A]/20"
            />
            <label htmlFor="reply-text" className="text-[13px] text-[#6E5A47]">
              Your reply
            </label>
            <textarea
              id="reply-text"
              name="reply"
              autoFocus
              maxLength={5000}
              placeholder={senderName ? `Dear ${senderName}, …` : "Dear …"}
              className="min-h-[150px] resize-y rounded-lg border border-[#D8C7AE] bg-[#FFFDF8] px-3 py-2 [font-family:var(--font-hand)] text-[22px] leading-snug text-[#2B2118] outline-none focus:border-[#B7794A] focus:ring-2 focus:ring-[#B7794A]/20"
            />
            <AnimatePresence>
              {error && (
                <motion.p
                  role="alert"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="text-sm text-[#8E2C2C]"
                >
                  {error}
                </motion.p>
              )}
            </AnimatePresence>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setState("closed");
                }}
                className="h-12 rounded-full px-5 text-sm font-medium text-[#4A3A2C] transition-colors hover:bg-[#E6DBC9]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={state === "sending"}
                className="h-12 flex-1 rounded-full bg-[#2B2118] text-sm font-medium text-[#F4EDE2] transition-opacity disabled:opacity-60"
              >
                {state === "sending" ? "Sealing…" : "Seal and send"}
              </button>
            </div>
          </motion.form>
        )}

        {state === "sent" && (
          <motion.div
            key="sent"
            role="status"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center gap-3 px-6 py-8 text-center"
          >
            <motion.div
              initial={{ scale: 0, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 320, damping: 14, delay: 0.1 }}
              className="flex h-14 w-14 items-center justify-center rounded-full"
              style={{ backgroundColor: SEAL_COLOR }}
            >
              <motion.svg
                aria-hidden="true"
                width="26"
                height="26"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#FBEFE4"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.35, delay: 0.3, ease: EASE }}
              >
                <path d="m5 12 5 5 9-10" />
              </motion.svg>
            </motion.div>
            <p className="text-lg font-semibold text-[#2B2118]">Your reply is on its way</p>
            <p className="text-sm text-[#6E5A47]">{senderName ?? "They"} will find it in their Briefinly letters.</p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
