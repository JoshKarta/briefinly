"use client";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";

export const SEAL_COLOR = "#8E2C2C";
const EASE = [0.22, 1, 0.36, 1] as const;

type Phase = "sealed" | "cracking" | "unfolding" | "rising";

// How long each step of the opening lasts, in ms. The letter view takes over
// after the last one.
const STEP_MS: Record<Exclude<Phase, "sealed">, number> = {
  cracking: 380,
  unfolding: 560,
  rising: 720,
};

type EnvelopeProps = {
  senderName: string | null;
  sentAt: number | null;
  reduceMotion: boolean;
  onOpened: () => void;
};

export function formatLetterDate(timestamp: number, month: "short" | "long") {
  return new Date(timestamp).toLocaleDateString("en-GB", {
    day: "numeric",
    month,
    year: "numeric",
  });
}

export default function Envelope({
  senderName,
  sentAt,
  reduceMotion,
  onOpened,
}: EnvelopeProps) {
  const [phase, setPhase] = useState<Phase>("sealed");

  useEffect(() => {
    if (phase === "sealed") return;
    const next: Record<Exclude<Phase, "sealed">, () => void> = {
      cracking: () => setPhase("unfolding"),
      unfolding: () => setPhase("rising"),
      rising: onOpened,
    };
    const timer = setTimeout(next[phase], STEP_MS[phase]);
    return () => clearTimeout(timer);
  }, [phase, onOpened]);

  const open = () => {
    if (phase !== "sealed") return;
    if (reduceMotion) onOpened();
    else setPhase("cracking");
  };

  const opening = phase !== "sealed";
  const flapOpen = phase === "unfolding" || phase === "rising";
  const initial = senderName?.trim().charAt(0).toUpperCase() || null;

  return (
    <motion.section
      key="envelope"
      aria-label="Sealed letter"
      className="flex min-h-[100dvh] flex-col items-center justify-center px-6 py-10"
      exit={{ opacity: 0, y: 40, transition: { duration: 0.45, ease: EASE } }}
    >
      <motion.div
        className="flex flex-col items-center gap-2 text-center"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: opening ? 0 : 1, y: opening ? -12 : 0 }}
        transition={{ duration: 0.5, ease: EASE, delay: opening ? 0 : 0.6 }}
      >
        <p className="text-xs uppercase tracking-[0.18em] text-[#7A6553]">
          You&apos;ve got a letter
        </p>
        <h1 className="text-[28px] font-semibold leading-tight text-[#2B2118] sm:text-[32px]">
          {senderName ? `From ${senderName}` : "Someone wrote you a letter"}
        </h1>
      </motion.div>

      {/* The envelope slides in from below, then waits for the seal to be broken. */}
      <motion.div
        className="relative mt-14 aspect-[3/2] w-[min(340px,86vw)] [perspective:1100px]"
        initial={{ y: "60vh", rotate: -4 }}
        animate={{ y: 0, rotate: 0 }}
        transition={{ type: "spring", stiffness: 60, damping: 16, delay: 0.1 }}
      >
        {/* Inside of the envelope */}
        <div className="absolute inset-0 rounded-[10px] bg-[#CDAA76] shadow-[0_22px_44px_rgba(91,70,51,0.25),0_2px_6px_rgba(91,70,51,0.15)]" />

        {/* The letter, tucked inside; it rises out once the flap is open. The
            reading view picks it up through the shared layoutId. */}
        <motion.div
          layoutId="paper"
          className="absolute inset-x-[7%] bottom-[6%] top-[8%] z-10 rounded-[4px] bg-[#FFFDF8]"
          animate={{ y: phase === "rising" ? "-58%" : "0%" }}
          transition={{ duration: STEP_MS.rising / 1000, ease: EASE }}
        >
          <div className="mx-[14%] mt-[12%] flex flex-col gap-[7px]" aria-hidden="true">
            <span className="h-[3px] w-1/2 rounded bg-[#E7DCCB]" />
            <span className="h-[3px] w-full rounded bg-[#EFE6D8]" />
            <span className="h-[3px] w-5/6 rounded bg-[#EFE6D8]" />
          </div>
        </motion.div>

        {/* Front pocket with the V-shaped opening */}
        <svg
          aria-hidden="true"
          viewBox="0 0 300 200"
          preserveAspectRatio="none"
          className="absolute inset-0 z-20 h-full w-full overflow-visible"
        >
          <path
            d="M0 10 Q0 0 8 6 L150 112 L292 6 Q300 0 300 10 L300 190 Q300 200 290 200 L10 200 Q0 200 0 190 Z"
            fill="#E6CFA9"
          />
          <path d="M0 200 L150 112 L300 200" fill="none" stroke="#D3B88D" strokeWidth="1" />
        </svg>

        {sentAt !== null && (
          <div
            aria-hidden="true"
            className="absolute bottom-[10%] left-[6%] z-20 flex h-14 w-14 -rotate-12 items-center justify-center rounded-full border-[1.5px] border-[#7A6553]/40 text-center text-[9px] font-semibold leading-tight text-[#5B4633]/70"
          >
            {formatLetterDate(sentAt, "short").toUpperCase()}
          </div>
        )}

        {/* Top flap: folds open in 3D, then drops behind the rising letter. */}
        <motion.div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[58%] origin-top rounded-t-[10px] bg-[#D9BA88] [backface-visibility:visible] [clip-path:polygon(0_0,100%_0,50%_100%)]"
          initial={false}
          animate={{ rotateX: flapOpen ? 180 : 0, zIndex: flapOpen ? 5 : 30 }}
          transition={{
            rotateX: { duration: STEP_MS.unfolding / 1000, ease: [0.65, 0, 0.35, 1] },
            zIndex: { delay: flapOpen ? (STEP_MS.unfolding / 1000) * 0.5 : 0, duration: 0 },
          }}
          style={{ filter: flapOpen ? "brightness(1.04)" : undefined }}
        />

        {/* Wax seal: the thing to tap. It cracks in two and falls away. */}
        <div className="absolute left-1/2 top-[58%] z-40 -translate-x-1/2 -translate-y-1/2">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 16, delay: 0.9 }}
          >
          <motion.button
            type="button"
            onClick={open}
            disabled={opening}
            aria-label="Break the seal and open the letter"
            className="relative block h-16 w-16 rounded-full outline-none focus-visible:ring-4 focus-visible:ring-[#2B2118]/30"
            animate={{ scale: phase === "cracking" ? 1.12 : 1 }}
            whileHover={opening ? undefined : { scale: 1.07 }}
            whileTap={opening ? undefined : { scale: 0.94 }}
            transition={{ type: "spring", stiffness: 380, damping: 18 }}
          >
            {!opening && (
              <motion.span
                aria-hidden="true"
                className="absolute inset-0 rounded-full"
                style={{ boxShadow: `0 0 0 0 ${SEAL_COLOR}66` }}
                animate={{ boxShadow: [`0 0 0 0 ${SEAL_COLOR}55`, `0 0 0 14px ${SEAL_COLOR}00`] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut", delay: 1.6 }}
              />
            )}
            {(["left", "right"] as const).map((half) => (
              <motion.span
                key={half}
                aria-hidden="true"
                className="absolute inset-0 flex items-center justify-center rounded-full shadow-[0_4px_10px_rgba(60,20,20,0.35),inset_0_0_0_5px_rgba(255,255,255,0.12)]"
                style={{
                  backgroundColor: SEAL_COLOR,
                  clipPath: half === "left" ? "inset(0 50% 0 0)" : "inset(0 0 0 50%)",
                }}
                animate={
                  phase === "sealed"
                    ? { x: 0, y: 0, rotate: 0, opacity: 1 }
                    : {
                        x: half === "left" ? -22 : 22,
                        y: 46,
                        rotate: half === "left" ? -28 : 28,
                        opacity: 0,
                      }
                }
                transition={{ duration: 0.5, ease: [0.4, 0, 0.7, 0.2], delay: 0.18 }}
              >
                {initial ? (
                  <span className="[font-family:var(--font-hand)] text-[34px] font-bold leading-none text-[#FBEFE4]">
                    {initial}
                  </span>
                ) : (
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="#FBEFE4">
                    <path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.5 1.2 4.3 2.4.8-1.2 2.2-2.4 4.3-2.4 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z" />
                  </svg>
                )}
              </motion.span>
            ))}
          </motion.button>
          </motion.div>
        </div>
      </motion.div>

      <motion.div
        className="mt-12 flex flex-col items-center gap-5"
        initial={{ opacity: 0 }}
        animate={{ opacity: opening ? 0 : 1 }}
        transition={{ duration: 0.4, delay: opening ? 0 : 1.2 }}
      >
        <p className="text-center text-sm leading-relaxed text-[#6E5A47]">
          Tap the wax seal to open it.
        </p>
        <button
          type="button"
          onClick={open}
          disabled={opening}
          className="flex h-12 items-center gap-2 rounded-full bg-[#2B2118] px-7 text-[15px] font-medium text-[#F4EDE2] transition-transform hover:scale-[1.03] active:scale-[0.98]"
        >
          Break the seal
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14" />
            <path d="m13 6 6 6-6 6" />
          </svg>
        </button>
      </motion.div>
    </motion.section>
  );
}
