"use client";
import { useState, type ReactNode } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  CalendarDays,
  Check,
  Lock,
  PenLine,
  Plus,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { BrandMark, NAV_LINKS } from "./nav";
import { EASE, Reveal, groupInView, liftable, revealItem } from "./reveal";

function SectionHead({
  kicker,
  title,
  className,
}: {
  kicker?: string;
  title: string;
  className?: string;
}) {
  return (
    <Reveal className={cn("text-center", className)}>
      {kicker && (
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-seal">
          {kicker}
        </p>
      )}
      <h2 className="mx-auto mt-3 max-w-2xl text-balance text-[clamp(30px,4vw,48px)] font-bold leading-[1.1] tracking-[-0.03em] text-ink">
        {title}
      </h2>
    </Reveal>
  );
}

/* ---------------------------------------------------------------- How it works */

const STEPS = [
  {
    title: "Write it",
    text: "Give it a greeting and say what you mean. Add confetti if the moment calls for it.",
  },
  {
    title: "Seal and share",
    text: "Choose whether to sign it, date it and allow replies. Copy your private link and send it anywhere.",
  },
  {
    title: "They break the seal",
    text: "The envelope opens, the letter unfolds, and if you let them, they can write back.",
  },
];

export function HowItWorks() {
  return (
    <section
      id="how"
      className="mx-auto max-w-6xl scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28"
    >
      <SectionHead
        kicker="How it works"
        title="Three steps from blank page to opened letter"
      />
      <motion.ol
        {...groupInView}
        className="relative mt-14 grid gap-10 sm:mt-16 md:grid-cols-3 md:gap-8"
      >
        {/* connector behind the numbers on wide screens */}
        <motion.span
          aria-hidden
          className="absolute left-[16%] right-[16%] top-7 hidden h-px origin-left bg-line md:block"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1, ease: EASE, delay: 0.2 }}
        />
        {STEPS.map((s, i) => (
          <motion.li
            key={s.title}
            variants={revealItem}
            className="group relative flex flex-col items-center gap-3.5 text-center"
          >
            <motion.span
              whileHover={{ scale: 1.08, rotate: -6 }}
              whileTap={{ scale: 1.08, rotate: -6 }}
              className="flex h-14 w-14 items-center justify-center rounded-full border-[1.5px] border-line bg-paper font-hand text-[30px] font-bold text-seal transition-colors group-hover:border-seal group-hover:bg-seal group-hover:text-paper group-active:border-seal group-active:bg-seal group-active:text-paper"
            >
              {i + 1}
            </motion.span>
            <h3 className="text-lg font-semibold text-ink sm:text-[19px]">
              {s.title}
            </h3>
            <p className="max-w-[18em] text-[15px] leading-relaxed text-ink-soft">
              {s.text}
            </p>
          </motion.li>
        ))}
      </motion.ol>
    </section>
  );
}

/* ---------------------------------------------------------------- Features */

function Tile({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={revealItem}
      {...liftable}
      className={cn(
        "rounded-3xl border border-line bg-paper p-6 transition-shadow duration-300 hover:shadow-[0_24px_40px_-24px_rgba(91,70,51,0.45)] active:shadow-[0_24px_40px_-24px_rgba(91,70,51,0.45)] sm:p-7",
        className,
      )}
    >
      {children}
    </motion.div>
  );
}

function TileText({
  title,
  text,
  light,
}: {
  title: string;
  text: string;
  light?: boolean;
}) {
  return (
    <>
      <h3
        className={cn(
          "text-lg font-semibold sm:text-[19px]",
          light ? "text-[#F4EDE2]" : "text-ink",
        )}
      >
        {title}
      </h3>
      <p
        className={cn(
          "mt-2 text-[14.5px] leading-relaxed",
          light ? "text-[#F4EDE2]/75" : "text-ink-soft",
        )}
      >
        {text}
      </p>
    </>
  );
}

export function Features() {
  return (
    <section
      id="features"
      className="mx-auto max-w-6xl scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28"
    >
      <SectionHead
        kicker="Features"
        title="Small touches that make it feel real"
      />
      <motion.div
        {...groupInView}
        className="mt-14 grid gap-4 sm:mt-16 md:grid-cols-3"
      >
        {/* Big dark tile with a little envelope that opens on hover (mouse) or tap (touch) */}
        <EnvelopeTile />

        <Tile className="group flex flex-col">
          <div
            aria-hidden
            className="flex flex-1 items-center justify-center gap-2 py-6"
          >
            <span className="rounded-full bg-seal px-4 py-2.5 text-[13px] font-semibold text-paper transition-transform group-hover:-rotate-3">
              Love it
            </span>
            <span className="rounded-full border border-line px-4 py-2.5 text-[13px] font-medium text-ink">
              Write back
            </span>
          </div>
          <TileText
            title="Replies, if you want them"
            text="Let your reader answer. Their reply lands in your letters, and only you can read it."
          />
        </Tile>

        <Tile>
          <PenLine
            className="mb-4 h-7 w-7 text-seal"
            strokeWidth={1.8}
            aria-hidden
          />
          <TileText
            title="Signed — or a mystery"
            text="Sign with your name, or leave it off and let them guess."
          />
        </Tile>
        <Tile>
          <CalendarDays
            className="mb-4 h-7 w-7 text-seal"
            strokeWidth={1.8}
            aria-hidden
          />
          <TileText
            title="Dated, or timeless"
            text="Show the day you wrote it on the postmark, or keep it out of view."
          />
        </Tile>
        <Tile>
          <Sparkles
            className="mb-4 h-7 w-7 text-seal"
            strokeWidth={1.8}
            aria-hidden
          />
          <TileText
            title="Confetti on opening"
            text="Classic, stars, or any emoji you like, the moment the seal breaks."
          />
        </Tile>

        <Tile className="flex flex-col gap-4 bg-sunk sm:flex-row sm:items-center md:col-span-3">
          <Lock
            className="h-7 w-7 shrink-0 text-seal"
            strokeWidth={1.8}
            aria-hidden
          />
          <div>
            <TileText
              title="Private by link"
              text="Only people with the link can read a letter, and letters are kept out of search engines."
            />
          </div>
        </Tile>
      </motion.div>
    </section>
  );
}

function EnvelopeTile() {
  const [open, setOpen] = useState(false);

  return (
    <motion.div
      variants={revealItem}
      {...liftable}
      data-open={open}
      onHoverStart={() => setOpen(true)}
      onHoverEnd={() => setOpen(false)}
      onTap={(e) => {
        // Mouse users already open it by hovering; touch users toggle it.
        if ((e as PointerEvent).pointerType !== "mouse") setOpen((o) => !o);
      }}
      className="group flex cursor-pointer flex-col justify-between gap-8 rounded-3xl border border-transparent bg-[#2B2118] p-6 transition-shadow duration-300 hover:shadow-[0_24px_40px_-24px_rgba(91,70,51,0.45)] dark:border-line dark:bg-sunk sm:flex-row sm:items-center sm:p-7 md:col-span-2"
    >
      <div className="max-w-sm">
        <TileText
          light
          title="An envelope that really opens"
          text="Your reader taps the wax seal, the flap folds back, and the letter rises out and unfolds in handwriting."
        />
        <p className="mt-3 font-hand text-xl font-bold text-[#D4A373] sm:hidden">
          Tap to open
        </p>
      </div>
      {/*
        Opening: seal fades, flap folds back and drops behind the letter halfway through, then the letter rises.
        Closing runs the same steps in reverse: letter down first, then the flap folds shut, then the seal returns.
      */}
      <div
        aria-hidden
        className="relative mx-auto mt-10 h-[140px] w-[210px] shrink-0 -rotate-3 [perspective:700px] sm:mx-0 sm:mt-0"
      >
        <div className="absolute inset-0 z-0 rounded-b-[10px] rounded-t-[3px] bg-[#CDAA76]" />
        <div className="absolute inset-x-[8%] bottom-[8%] top-[10%] z-[2] rounded bg-[#FFFDF8] [transition:transform_420ms_cubic-bezier(.4,0,.2,1)] group-data-[open=true]:-translate-y-[48%] group-data-[open=true]:[transition:transform_560ms_cubic-bezier(.22,1,.36,1)_430ms]">
          <span className="mx-[14%] mt-[14%] flex flex-col gap-1.5">
            <span className="h-[3px] w-1/2 rounded bg-[#E7DCCB]" />
            <span className="h-[3px] w-full rounded bg-[#EFE6D8]" />
            <span className="h-[3px] w-4/5 rounded bg-[#EFE6D8]" />
          </span>
        </div>
        <div className="absolute inset-0 z-[3] rounded-b-[10px] rounded-t-[3px] bg-[#E6CFA9] [clip-path:polygon(0_0,50%_56%,100%_0,100%_100%,0_100%)]" />
        <div className="absolute inset-x-0 top-0 z-[4] h-[58%] origin-top [backface-visibility:visible] [transition:transform_420ms_cubic-bezier(.65,0,.35,1)_420ms,z-index_0s_420ms] group-data-[open=true]:z-[1] group-data-[open=true]:[transform:rotateX(180deg)] group-data-[open=true]:[transition:transform_460ms_cubic-bezier(.65,0,.35,1)_120ms,z-index_0s_350ms]">
          <svg
            viewBox="0 0 210 81"
            preserveAspectRatio="none"
            className="h-full w-full overflow-visible"
          >
            <path
              d="M1.5 1.5H208.5L105 78.5Z"
              fill="#D9BA88"
              stroke="#D9BA88"
              strokeWidth="3"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <div className="absolute left-1/2 top-[58%] z-[5] flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#8E2C2C] font-hand text-2xl font-bold text-[#FBEFE4] shadow-[0_4px_10px_rgba(0,0,0,0.35)] [transition:opacity_220ms_ease_820ms,transform_260ms_cubic-bezier(.3,1.5,.5,1)_820ms] group-data-[open=true]:scale-125 group-data-[open=true]:opacity-0 group-data-[open=true]:[transition:opacity_180ms,transform_180ms]">
          D
        </div>
      </div>
    </motion.div>
  );
}

/* ---------------------------------------------------------------- Pricing */

export function Pricing() {
  return (
    <section
      id="pricing"
      className="mx-auto max-w-5xl scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28"
    >
      <SectionHead
        kicker="Pricing"
        title="Start free. Upgrade when you want more."
      />
      <motion.div
        {...groupInView}
        className="mt-14 grid gap-5 sm:mt-16 md:grid-cols-2"
      >
        <Tile className="flex flex-col gap-5 p-7 sm:p-8">
          <div>
            <h3 className="text-xl font-semibold text-ink">Free</h3>
            <p className="mt-1.5 text-[14.5px] text-ink-soft">
              Everything you need to send a letter today.
            </p>
          </div>
          <p className="text-[44px] font-bold tracking-[-0.03em] text-ink">
            $0
          </p>
          <PlanList
            items={[
              "Wax-seal opening animation",
              "Replies and confetti",
              "Name and date options",
            ]}
          />
          <Link
            href="/dashboard/letters"
            className="mt-auto flex h-12 items-center justify-center rounded-full border-[1.5px] border-ink text-[15px] font-semibold text-ink transition-colors hover:bg-ink hover:text-canvas active:bg-ink active:text-canvas"
          >
            Start writing
          </Link>
        </Tile>
        <Tile className="relative flex flex-col gap-5 border-transparent bg-[#2B2118] p-7 dark:border-line dark:bg-sunk sm:p-8">
          <span className="absolute -top-3 left-8 rounded-full bg-[#8E2C2C] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#FBEFE4]">
            Pro
          </span>
          <div>
            <h3 className="text-xl font-semibold text-[#F4EDE2]">Pro</h3>
            <p className="mt-1.5 text-[14.5px] text-[#F4EDE2]/75">
              [DESCRIBE WHO PRO IS FOR]
            </p>
          </div>
          <p className="text-[36px] font-bold tracking-[-0.03em] text-[#F4EDE2] sm:text-[44px]">
            [YOUR PRICE]{" "}
            <span className="whitespace-nowrap text-[15px] font-medium text-[#F4EDE2]/70">
              / month
            </span>
          </p>
          <PlanList
            light
            items={["Everything in Free", "[PRO FEATURE]", "[PRO FEATURE]"]}
          />
          <Link
            href="/dashboard/letters"
            className="mt-auto flex h-12 items-center justify-center rounded-full bg-[#F4EDE2] text-[15px] font-semibold text-[#2B2118] transition-transform hover:-translate-y-0.5 active:-translate-y-0.5"
          >
            Get Pro
          </Link>
        </Tile>
      </motion.div>
    </section>
  );
}

function PlanList({ items, light }: { items: string[]; light?: boolean }) {
  return (
    <ul
      className={cn(
        "flex flex-col gap-2.5 text-[14.5px]",
        light ? "text-[#F4EDE2]" : "text-ink",
      )}
    >
      {items.map((item, i) => (
        <li key={`${item}-${i}`} className="flex items-center gap-2.5">
          <Check
            className={cn(
              "h-4 w-4 shrink-0",
              light ? "text-[#D4A373]" : "text-seal",
            )}
            strokeWidth={2.4}
            aria-hidden
          />
          {item}
        </li>
      ))}
    </ul>
  );
}

/* ---------------------------------------------------------------- FAQ */

const FAQS = [
  [
    "Does my reader need an account?",
    "No. Anyone with the link can open your letter in their browser — no sign-up, no app.",
  ],
  [
    "Can I send a letter without my name?",
    "Yes. Untick “Sign with my name” when you write it, and the envelope simply says someone wrote them a letter.",
  ],
  [
    "Can they write back?",
    "Only if you let them. Turn on “Let them write back” and their reply appears under that letter in your dashboard.",
  ],
  [
    "Who can see my letters?",
    "Only people you share the link with. Letters are not listed anywhere and are kept out of search engines.",
  ],
] as const;

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section
      id="faq"
      className="mx-auto max-w-3xl scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28"
    >
      <SectionHead title="Questions" />
      <motion.div {...groupInView} className="mt-10 border-t border-line">
        {FAQS.map(([q, a], i) => {
          const isOpen = open === i;
          return (
            <motion.div
              key={q}
              variants={revealItem}
              className="border-b border-line"
            >
              <h3>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`faq-${i}`}
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="flex min-h-16 w-full items-center justify-between gap-4 rounded-lg px-1 py-4 text-left text-base font-semibold text-ink transition-colors hover:text-seal active:text-seal sm:text-[17px]"
                >
                  {q}
                  <motion.span
                    animate={{ rotate: isOpen ? 45 : 0 }}
                    transition={{ duration: 0.25 }}
                    className="shrink-0 text-seal"
                  >
                    <Plus className="h-5 w-5" aria-hidden />
                  </motion.span>
                </button>
              </h3>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={`faq-${i}`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: EASE }}
                    className="overflow-hidden"
                  >
                    <p className="px-1 pb-5 text-[15px] leading-relaxed text-ink-soft">
                      {a}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </motion.div>
    </section>
  );
}

/* ---------------------------------------------------------------- CTA + footer */

export function FinalCta() {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6 sm:pb-24">
      <Reveal>
        <motion.div
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 1.01 }}
          transition={{ type: "spring", stiffness: 260, damping: 24 }}
          className="flex flex-col items-center gap-5 rounded-[28px] bg-[#2B2118] px-6 py-14 text-center dark:bg-sunk dark:ring-1 dark:ring-line sm:rounded-[32px] sm:px-12 sm:py-16"
        >
          <p className="font-hand text-[clamp(44px,6vw,72px)] font-bold leading-none text-[#D4A373]">
            Dear someone,
          </p>
          <p className="max-w-[28em] text-[15.5px] leading-relaxed text-[#F4EDE2]/80 sm:text-[17px]">
            There&apos;s a person who&apos;d love to hear from you. Write it
            today — it only takes a minute to seal.
          </p>
          <Link
            href="/dashboard/letters"
            className="group mt-2 flex h-14 items-center gap-2.5 rounded-full bg-[#F4EDE2] px-7 text-[15.5px] font-semibold text-[#2B2118] transition-transform hover:-translate-y-1 active:-translate-y-0.5"
          >
            Write a letter
            <ArrowRight className="h-[18px] w-[18px] transition-transform group-hover:translate-x-1 group-active:translate-x-1" />
          </Link>
        </motion.div>
      </Reveal>
    </section>
  );
}

export function LandingFooter() {
  return (
    <footer className="mx-auto flex max-w-6xl flex-col items-center gap-5 border-t border-line px-4 py-10 text-sm text-ink-soft sm:flex-row sm:justify-between sm:px-6">
      <Link href="/" className="flex items-center gap-2 font-bold text-ink">
        <BrandMark className="h-8 w-8 rounded-[9px]" />
        Briefinly
      </Link>
      <nav
        aria-label="Footer"
        className="flex flex-wrap justify-center gap-x-6 gap-y-2"
      >
        {NAV_LINKS.map((l) => (
          <a
            key={l.href}
            href={l.href}
            className="transition-colors hover:text-ink active:text-ink"
          >
            {l.label}
          </a>
        ))}
      </nav>
      <span>© {new Date().getFullYear()} Briefinly</span>
    </footer>
  );
}
