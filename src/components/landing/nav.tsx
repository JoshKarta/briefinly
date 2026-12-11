"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { SignInButton, SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import { ArrowRight, Mail, Menu, X } from "lucide-react";
import { ModeToggle } from "@/components/mode-toggle";
import { cn } from "@/lib/utils";
import { EASE } from "./reveal";

export const NAV_LINKS = [
  { label: "How it works", href: "#how" },
  { label: "Features", href: "#features" },
  { label: "Pricing", href: "#pricing" },
  { label: "FAQ", href: "#faq" },
];

export function BrandMark({ className }: { className?: string }) {
  return (
    <span className={cn("flex h-9 w-9 items-center justify-center rounded-[11px] bg-ink text-canvas", className)}>
      <Mail className="h-[18px] w-[18px]" strokeWidth={1.8} aria-hidden />
    </span>
  );
}

export default function LandingNav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <motion.header
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: EASE }}
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,backdrop-filter] duration-300",
        scrolled && "bg-canvas/80 shadow-[0_1px_0_rgb(var(--bf-line))] backdrop-blur-md",
      )}
    >
      <nav aria-label="Main" className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:h-[72px] sm:px-6">
        <Link href="/" className="group flex items-center gap-2.5">
          <BrandMark className="transition-transform duration-300 group-hover:-rotate-6 group-active:-rotate-6" />
          <span className="text-xl font-bold tracking-tight text-ink sm:text-[22px]">Briefinly</span>
        </Link>

        <ul className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                className="rounded-full px-3.5 py-2 text-[14.5px] font-medium text-ink-soft transition-colors hover:bg-sunk hover:text-ink"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <ModeToggle className="h-10 w-10 rounded-full border-line bg-transparent text-ink hover:bg-sunk dark:border-line" />
          {mounted && (
            <>
              <SignedOut>
                <SignInButton>
                  <button
                    type="button"
                    className="group hidden h-11 items-center gap-2 rounded-full border-[1.5px] border-ink px-5 text-sm font-semibold text-ink transition-colors hover:bg-ink hover:text-canvas active:bg-ink active:text-canvas sm:flex"
                  >
                    Sign in
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </button>
                </SignInButton>
              </SignedOut>
              <SignedIn>
                <Link
                  href="/dashboard"
                  className="hidden h-11 items-center rounded-full bg-ink px-5 text-sm font-semibold text-canvas transition-transform hover:-translate-y-0.5 active:translate-y-0 sm:flex"
                >
                  Dashboard
                </Link>
                <UserButton afterSignOutUrl="/" />
              </SignedIn>
            </>
          )}
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="landing-menu"
            onClick={() => setOpen((o) => !o)}
            className="flex h-11 w-11 items-center justify-center rounded-full text-ink transition-colors hover:bg-sunk active:bg-sunk lg:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="landing-menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: EASE }}
            className="mx-3 rounded-2xl border border-line bg-paper p-2 shadow-[0_24px_48px_-24px_rgba(43,33,24,0.4)] lg:hidden"
          >
            <ul>
              {NAV_LINKS.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="flex h-12 items-center rounded-xl px-4 text-[15px] font-medium text-ink hover:bg-sunk active:bg-sunk"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
            {mounted && (
              <>
                <SignedOut>
                  <SignInButton>
                    <button
                      type="button"
                      className="mt-1 flex h-12 w-full items-center justify-center rounded-xl bg-ink text-[15px] font-semibold text-canvas sm:hidden"
                    >
                      Sign in
                    </button>
                  </SignInButton>
                </SignedOut>
                <SignedIn>
                  <Link
                    href="/dashboard"
                    className="mt-1 flex h-12 w-full items-center justify-center rounded-xl bg-ink text-[15px] font-semibold text-canvas sm:hidden"
                  >
                    Dashboard
                  </Link>
                </SignedIn>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
