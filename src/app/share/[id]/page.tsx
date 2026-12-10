"use client";
import { useCallback, useState } from "react";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { basicConfetti, customConfetti, starsConfetti } from "@/constants/confetti-types";
import Envelope from "./Envelope";
import Letter from "./Letter";

export default function SharedLetterPage() {
  const params = useParams<{ id: string }>();
  const letter = useQuery(api.letters.getSharedLetter, { letter_id: params.id });
  const [opened, setOpened] = useState(false);
  const reduceMotion = useReducedMotion() ?? false;

  const handleOpened = useCallback(() => {
    setOpened(true);
    if (!letter?.confetti || reduceMotion) return;
    // Let the letter settle into place before celebrating.
    setTimeout(() => {
      if (letter.confetti_type === "stars") starsConfetti();
      else if (letter.confetti_type === "custom" && letter.confetti_emoji) customConfetti(letter.confetti_emoji);
      else basicConfetti();
    }, 700);
  }, [letter, reduceMotion]);

  if (letter === undefined) {
    return (
      <main className="flex min-h-[100dvh] items-center justify-center" aria-busy="true">
        <motion.div
          aria-label="Loading your letter"
          role="img"
          className="aspect-[3/2] w-[min(340px,86vw)] rounded-[10px] bg-[#E6CFA9]"
          animate={{ opacity: [0.45, 0.8, 0.45] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
        />
      </main>
    );
  }

  if (letter === null) {
    return (
      <main className="flex min-h-[100dvh] flex-col items-center justify-center gap-4 px-6 text-center">
        <h1 className="text-2xl font-semibold text-[#2B2118]">This letter couldn&apos;t be found</h1>
        <p className="max-w-sm text-sm text-[#6E5A47]">
          The link may be incomplete, or the letter may have been removed.
        </p>
        <Link
          href="/"
          className="mt-2 flex h-12 items-center rounded-full bg-[#2B2118] px-6 text-sm font-medium text-[#F4EDE2]"
        >
          Write a letter of your own
        </Link>
      </main>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      {/* Both scenes share one grid cell so the envelope can fade out while
          the letter grows from it, without the page jumping. */}
      <main className="grid min-h-[100dvh] overflow-x-hidden [&>*]:col-start-1 [&>*]:row-start-1">
        <AnimatePresence>
          {opened ? (
            <Letter key="letter" letter={letter} onReseal={() => setOpened(false)} />
          ) : (
            <Envelope
              key="envelope"
              senderName={letter.sender_name}
              sentAt={letter.sent_at}
              reduceMotion={reduceMotion}
              onOpened={handleOpened}
            />
          )}
        </AnimatePresence>
      </main>
    </MotionConfig>
  );
}
