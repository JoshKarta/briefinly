"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionTemplate,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import { ArrowRight, ArrowUpRight, Mail, MailOpen, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { EASE } from "./reveal";

const FEATHER = 110;

const SAMPLES = [
  { title: "Dear Jane,", line: "About that rainy afternoon…", tag: "Love note", date: "10 Dec", initial: "D" },
  { title: "Happy birthday!", line: "Another trip around the sun.", tag: "Birthday", date: "4 Dec", initial: "M" },
  { title: "Thank you,", line: "Your class changed things.", tag: "Thank-you", date: "28 Nov", initial: "S" },
];

const OCCASIONS = ["Birthdays", "Thank-yous", "Love notes", "Farewells", "Congratulations", "Just because"];

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay, ease: EASE },
});

export default function Hero() {
  const reduce = useReducedMotion() ?? false;
  const [opened, setOpened] = useState(false);
  const [touched, setTouched] = useState(false);
  const [top, setTop] = useState(0);

  const heroRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const waveRef = useRef<HTMLDivElement>(null);
  const maxRef = useRef(2000);

  // The colour wave: a greyscale layer with a growing hole centred on the switch.
  const radius = useMotionValue(0);
  const inner = useTransform(radius, (r) => Math.max(0, r - FEATHER));
  const wx = useMotionValue(0);
  const wy = useMotionValue(0);
  const mask = useMotionTemplate`radial-gradient(circle at ${wx}px ${wy}px, transparent ${inner}px, #000 ${radius}px)`;

  // Hide the layer entirely once the colour has covered the hero.
  useMotionValueEvent(radius, "change", (r) => {
    if (waveRef.current) waveRef.current.style.visibility = r >= maxRef.current ? "hidden" : "visible";
  });

  const measure = useCallback(() => {
    const hero = heroRef.current?.getBoundingClientRect();
    const sw = toggleRef.current?.getBoundingClientRect();
    if (!hero || !sw) return;
    const x = sw.left + sw.width / 2 - hero.left;
    const y = sw.top + sw.height / 2 - hero.top;
    wx.set(x);
    wy.set(y);
    maxRef.current =
      Math.max(
        Math.hypot(x, y),
        Math.hypot(hero.width - x, y),
        Math.hypot(x, hero.height - y),
        Math.hypot(hero.width - x, hero.height - y),
      ) + FEATHER;
    if (radius.get() > 0) radius.set(maxRef.current);
  }, [radius, wx, wy]);

  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  const setOpen = useCallback(
    (next: boolean) => {
      measure();
      setOpened(next);
      const target = next ? maxRef.current : 0;
      if (reduce) radius.set(target);
      else
        animate(radius, target, {
          duration: next ? 0.95 : 0.6,
          delay: next && radius.get() === 0 ? 0.1 : 0,
          ease: next ? [0.33, 0.05, 0.25, 1] : [0.55, 0, 0.3, 1],
        });
    },
    [measure, radius, reduce],
  );

  // Left alone, it opens itself once.
  useEffect(() => {
    if (touched) return;
    const t = setTimeout(() => setOpen(true), reduce ? 0 : 2600);
    return () => clearTimeout(t);
  }, [touched, setOpen, reduce]);

  const toggle = () => {
    setTouched(true);
    setOpen(!opened);
  };

  return (
    <section
      ref={heroRef}
      id="top"
      aria-labelledby="hero-title"
      className="relative overflow-hidden pb-14 pt-28 sm:pt-32 xl:min-h-[1000px]"
    >
      <div className="bf-grid pointer-events-none absolute inset-0" aria-hidden />
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        <span className="bf-pulse bg-seal" style={{ left: "calc(50% - 290px)", animationDelay: "1.2s" }} />
        <span className="bf-pulse bg-kraft" style={{ left: "calc(50% + 158px)", animationDelay: "3.4s", animationDuration: "10s" }} />
        <span className="bf-pulse bg-seal" style={{ left: "calc(50% + 506px)", animationDelay: "5s", animationDuration: "9s" }} />
        <span className="bf-pulse bg-kraft" style={{ left: "calc(50% - 638px)", animationDelay: "2.2s", animationDuration: "11s" }} />
      </div>

      <div className="relative z-10 mx-auto flex max-w-7xl flex-col items-center px-4 text-center sm:px-6">
        <motion.p
          {...fadeUp(0.1)}
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-line bg-paper py-1.5 pl-1.5 pr-3.5 text-[10.5px] font-semibold uppercase tracking-[0.24em] text-seal sm:text-[11px]"
        >
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-seal font-hand text-sm font-bold tracking-normal text-paper">B</span>
          Letters, sealed with care
        </motion.p>

        <h1
          id="hero-title"
          className="text-[clamp(46px,7.4vw,104px)] font-extrabold leading-[0.95] tracking-[-0.045em] text-ink"
        >
          <motion.span {...fadeUp(0.15)} className="block">Letters</motion.span>
          <motion.span {...fadeUp(0.23)} className="block">
            <span className="relative inline-block">
              meant to be
              <motion.span
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: "spring", stiffness: 360, damping: 20, delay: 0.5 }}
                className="absolute left-[calc(100%+0.3em)] top-1/2 hidden -translate-y-[46%] sm:block"
              >
                <Link
                  href="/dashboard/letters"
                  aria-label="Write your first letter"
                  className="flex h-[max(44px,0.6em)] w-[max(44px,0.6em)] items-center justify-center rounded-full bg-seal text-paper shadow-[0_16px_30px_-14px_rgba(142,44,44,0.8)] transition-transform duration-300 hover:-translate-y-1 hover:rotate-12 active:-translate-y-1 active:rotate-12"
                >
                  <ArrowUpRight className="h-[40%] w-[40%]" strokeWidth={2.4} />
                </Link>
              </motion.span>
            </span>
          </motion.span>
          <motion.span {...fadeUp(0.31)} className="block whitespace-nowrap text-[1.3em] leading-[0.92] tracking-[-0.05em]">
            <span className="sr-only">opened.</span>
            <span className="relative inline-block">
              <button
                ref={toggleRef}
                type="button"
                role="switch"
                aria-checked={opened}
                aria-label="Open the letters"
                onClick={toggle}
                className={cn(
                  "group relative mr-[0.06em] inline-block h-[0.72em] w-[1.66em] cursor-pointer rounded-full border-[0.045em] align-baseline shadow-[inset_0_0.02em_0.06em_rgba(43,33,24,0.1)] transition-colors duration-300 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-4 focus-visible:outline-ink",
                  opened ? "border-seal bg-seal/15" : "border-ink-soft/40 bg-sunk hover:border-ink-soft/70",
                )}
              >
                <span
                  className={cn(
                    "absolute left-[0.07em] top-1/2 -mt-[0.28em] flex h-[0.56em] w-[0.56em] items-center justify-center rounded-full shadow-[0_0.03em_0.1em_rgba(43,33,24,0.3)] transition-[transform,background-color] duration-500 [transition-timing-function:cubic-bezier(.3,1.35,.5,1)] group-active:scale-x-110 group-active:scale-y-90",
                    opened ? "translate-x-[0.92em] bg-seal group-hover:translate-x-[0.88em]" : "bg-ink-soft/60 group-hover:translate-x-[0.04em]",
                  )}
                >
                  <span className="font-hand text-[0.36em] font-bold leading-none tracking-normal text-paper">B</span>
                </span>
              </button>
              <AnimatePresence>
                {!touched && !opened && (
                  <motion.span
                    aria-hidden
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1, transition: { delay: 1.2 } }}
                    exit={{ opacity: 0 }}
                    className="pointer-events-none absolute bottom-[72%] right-[calc(100%+0.1em)] hidden items-start gap-1 whitespace-nowrap font-hand text-2xl font-bold tracking-normal text-seal lg:flex"
                  >
                    Click to open
                    <svg width="40" height="26" viewBox="0 0 40 26" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" className="mt-2.5">
                      <path d="M2 5.5C13 1.5 27 3.5 34.5 17" />
                      <path d="m28.2 15.4 6.6 2.4 1.1-6.9" />
                    </svg>
                  </motion.span>
                )}
              </AnimatePresence>
            </span>
            <span aria-hidden>pened.</span>
          </motion.span>
        </h1>

        <motion.p {...fadeUp(0.45)} className="mt-7 max-w-[31em] text-pretty text-[15.5px] leading-relaxed text-ink-soft sm:text-[17px]">
          Write it once, seal it with wax, and send a link that opens like a real envelope — with your name, the date and
          replies only if you want them.
        </motion.p>

        <motion.div {...fadeUp(0.55)} className="mt-8 flex w-full flex-col items-center gap-3 sm:w-auto sm:flex-row sm:gap-4">
          <Link
            href="/dashboard/letters"
            className="group flex h-14 w-full items-center justify-center gap-2.5 rounded-full bg-ink px-7 text-[15.5px] font-semibold text-canvas shadow-[0_16px_30px_-16px_rgba(43,33,24,0.8)] transition-transform duration-300 hover:-translate-y-1 active:-translate-y-0.5 sm:w-auto"
          >
            Write your first letter
            <ArrowRight className="h-[18px] w-[18px] transition-transform group-hover:translate-x-1 group-active:translate-x-1" />
          </Link>
          <a
            href="#how"
            className="group flex h-14 w-full items-center justify-center gap-2.5 rounded-full border-[1.5px] border-line bg-paper px-7 text-[15.5px] font-semibold text-ink transition-[transform,border-color] duration-300 hover:-translate-y-1 hover:border-ink-soft active:-translate-y-0.5 sm:w-auto"
          >
            <Play className="h-4 w-4 fill-seal text-seal" strokeWidth={0} />
            See how it opens
          </a>
        </motion.div>
      </div>

      {/* Floating pieces: placed around the headline on wide screens, in a row underneath otherwise */}
      <div className="relative z-20 mt-14 flex flex-wrap items-center justify-center gap-x-12 gap-y-10 px-4 xl:pointer-events-none xl:absolute xl:inset-0 xl:mt-0 xl:block">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.6, ease: EASE }}
          className="xl:pointer-events-auto xl:absolute xl:left-[calc(50%-610px)] xl:top-[220px]"
        >
          <StatusCard opened={opened} />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.68, ease: EASE }}
          className="xl:pointer-events-auto xl:absolute xl:left-[calc(50%+370px)] xl:top-[350px]"
        >
          <LetterStack opened={opened} top={top} onNext={() => setTop((t) => (t + 1) % SAMPLES.length)} />
        </motion.div>

        <Connector side="left" className="left-[calc(50%-420px)] top-[300px]" />
        <Connector side="right" className="left-[calc(50%+320px)] top-[520px]" />

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.95, ease: EASE }}
          className="hidden xl:absolute xl:bottom-[90px] xl:right-[calc(50%-640px)] xl:block"
        >
          <WaxBadge opened={opened} />
        </motion.div>
      </div>

      <div className="relative z-10 mx-auto mt-16 flex max-w-7xl flex-col items-center gap-4 px-4 sm:px-6 xl:mt-[230px]">
        <motion.p {...fadeUp(0.85)} className="text-[10.5px] font-semibold uppercase tracking-[0.28em] text-ink-soft sm:text-[11px]">
          Made for the moments that matter
        </motion.p>
        <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2 font-hand text-[26px] font-bold text-ink-soft sm:gap-x-8 sm:text-[30px]">
          {OCCASIONS.map((o, i) => (
            <motion.li
              key={o}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.95 + i * 0.06, ease: EASE }}
              whileHover={{ rotate: -3, y: -2 }}
              whileTap={{ rotate: -3, y: -2 }}
              className="cursor-default transition-colors hover:text-seal active:text-seal"
            >
              {o}
            </motion.li>
          ))}
        </ul>
      </div>

      <motion.div
        ref={waveRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 z-40 backdrop-grayscale"
        style={{ WebkitMaskImage: mask, maskImage: mask }}
      />
    </section>
  );
}

function StatusCard({ opened }: { opened: boolean }) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      whileTap={{ y: -4 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className="flex items-start gap-3.5 rounded-[18px] border border-line bg-paper py-4 pl-4 pr-6 text-left shadow-[0_18px_36px_-18px_rgba(91,70,51,0.35)]"
    >
      <span
        className={cn(
          "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors delay-300 duration-500",
          opened ? "bg-seal/15 text-seal" : "bg-sunk text-ink-soft",
        )}
      >
        {opened ? <MailOpen className="h-[22px] w-[22px]" strokeWidth={1.8} /> : <Mail className="h-[22px] w-[22px]" strokeWidth={1.8} />}
      </span>
      <span className="flex flex-col">
        <span className="text-[13px] font-medium text-ink-soft">Your letter is</span>
        <span className="relative h-7 overflow-hidden text-xl font-semibold tracking-tight text-ink">
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span
              key={opened ? "on" : "off"}
              className="block"
              initial={{ y: "105%" }}
              animate={{ y: 0 }}
              exit={{ y: "-105%" }}
              transition={{ duration: 0.42, ease: [0.65, 0, 0.35, 1], delay: opened ? 0.25 : 0 }}
            >
              {opened ? "Opened" : "Sealed"}
            </motion.span>
          </AnimatePresence>
        </span>
        <span className="text-[11.5px] text-ink-soft/80">{opened ? "Read just now · replies on" : "Waiting for its reader"}</span>
      </span>
    </motion.div>
  );
}

function LetterStack({ opened, top, onNext }: { opened: boolean; top: number; onNext: () => void }) {
  const n = SAMPLES.length;
  return (
    <button
      type="button"
      onClick={onNext}
      aria-label="Sample letters: show the next one"
      className="relative block h-[150px] w-[250px] cursor-pointer rounded-2xl focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-4 focus-visible:outline-ink"
    >
      {SAMPLES.map((s, i) => {
        const place = (i - top + n) % n;
        const tilt = opened ? 4 : 9;
        const delay = opened ? 0.35 + place * 0.14 : 0;
        return (
          <motion.span
            key={s.title}
            className="absolute inset-0 flex flex-col items-start rounded-2xl bg-paper px-[18px] py-4 text-left"
            style={{ zIndex: n - place }}
            initial={false}
            animate={{
              x: -12 * place,
              y: 10 * place,
              rotate: tilt + 4 * place,
              scale: 1 - 0.035 * place,
              boxShadow: place === 0 ? "0 26px 46px -22px rgba(91,70,51,0.45)" : "0 10px 24px -18px rgba(91,70,51,0.35)",
            }}
            whileHover={place === 0 ? { y: -6, rotate: 0 } : undefined}
            whileTap={place === 0 ? { y: -6, rotate: 0, scale: 0.98 } : undefined}
            transition={{ type: "spring", stiffness: 170, damping: 19 }}
          >
            <span className="flex w-full items-center justify-between text-[10px] font-semibold uppercase tracking-[0.22em] text-ink-soft/80">
              Sample letter
              <span className="text-[10px] normal-case tracking-normal text-ink-soft">{s.date}</span>
            </span>
            <span className="mt-1.5 font-hand text-[30px] font-bold leading-none text-ink">{s.title}</span>
            <span className="mt-1 text-[11.5px] text-ink-soft">{s.line}</span>
            <span className="mt-auto flex w-full items-end justify-between">
              <span className="rounded-full border border-line px-2.5 py-0.5 text-[10.5px] font-medium text-ink-soft">{s.tag}</span>
              <span className="relative h-9 w-9">
                <motion.span
                  className="absolute inset-[3px] rounded-full border-[1.5px] border-dashed border-ink-soft/40"
                  initial={false}
                  animate={{ opacity: opened ? 0 : 1, scale: opened ? 0.8 : 1 }}
                  transition={{ duration: 0.25, delay }}
                />
                <motion.span
                  className="absolute inset-0 flex items-center justify-center rounded-full bg-[#8E2C2C] font-hand text-xl font-bold text-[#FBEFE4] shadow-[0_3px_8px_rgba(60,20,20,0.35)]"
                  initial={false}
                  animate={opened ? { opacity: 1, scale: 1, rotate: 0 } : { opacity: 0, scale: 1.6, rotate: -28 }}
                  transition={
                    opened
                      ? { type: "spring", stiffness: 420, damping: 20, delay, opacity: { duration: 0.12, delay } }
                      : { duration: 0.22 }
                  }
                >
                  {s.initial}
                </motion.span>
              </span>
            </span>
          </motion.span>
        );
      })}
    </button>
  );
}

function Connector({ side, className }: { side: "left" | "right"; className?: string }) {
  const d = side === "left" ? "M2 2C30 4 56 26 58 58" : "M58 2C57 30 36 56 4 60";
  const dot = side === "left" ? [58, 58] : [4, 60];
  return (
    <svg aria-hidden width="62" height="64" viewBox="0 0 62 64" fill="none" className={cn("absolute hidden text-line xl:block", className)}>
      <motion.path
        d={d}
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray="1"
        initial={{ strokeDashoffset: 1 }}
        animate={{ strokeDashoffset: 0 }}
        transition={{ duration: 0.7, delay: 0.75, ease: [0.65, 0, 0.35, 1] }}
      />
      <motion.circle
        cx={dot[0]}
        cy={dot[1]}
        r="3.2"
        className="fill-seal"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 420, damping: 18, delay: 1.3 }}
      />
    </svg>
  );
}

function WaxBadge({ opened }: { opened: boolean }) {
  return (
    <motion.div
      whileHover={{ y: -6, rotate: -10 }}
      whileTap={{ y: -6, rotate: -10 }}
      animate={{ rotate: -6, scale: opened ? [1, 1.07, 0.97, 1] : 0.94 }}
      transition={{ duration: 0.6, delay: opened ? 0.55 : 0 }}
      className="h-[140px] w-[140px]"
    >
      <svg role="img" aria-label={`Wax seal: ${opened ? "opened" : "sealed"}`} viewBox="0 0 160 160" className="h-full w-full drop-shadow-[0_10px_18px_rgba(60,20,20,0.3)]">
        <defs>
          <path id="bf-seal-top" d="M44 80a36 36 0 0 1 72 0" />
          <path id="bf-seal-bottom" d="M35.5 80a44.5 44.5 0 0 0 89 0" />
        </defs>
        <path
          d="M80 12c22 0 36 6 50 22s20 30 18 50-10 34-26 46-34 18-52 16-34-10-46-26S8 92 12 72s14-36 30-48 22-12 38-12z"
          className="transition-[fill] delay-500 duration-500"
          fill={opened ? "#8E2C2C" : "#9B8B7A"}
        />
        <circle cx="80" cy="80" r="52" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="2" />
        <circle cx="80" cy="80" r="25" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="2" />
        <text fontSize="10.5" fontWeight="700" fill="#FBEFE4" letterSpacing="2">
          <textPath href="#bf-seal-top" startOffset="50%" textAnchor="middle">
            {opened ? "OPENED" : "SEALED"}
          </textPath>
        </text>
        <text fontSize="9" fontWeight="600" fill="#FBEFE4" letterSpacing="2">
          <textPath href="#bf-seal-bottom" startOffset="50%" textAnchor="middle">
            SEALED WITH CARE
          </textPath>
        </text>
        <text x="80" y="92" textAnchor="middle" className="font-hand" fontSize="34" fontWeight="700" fill="#FBEFE4">
          B
        </text>
      </svg>
    </motion.div>
  );
}
