"use client";
import React, { ReactNode, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { UserButton, useUser } from "@clerk/nextjs";
import { Home, Mail, Menu, PenLine, X } from "lucide-react";
import { ModeToggle } from "@/components/mode-toggle";
import { cn } from "@/lib/utils";
import NewLetterDialog from "./letters/create-letter";

const NAV = [
  { label: "Home", href: "/dashboard", icon: Home },
  { label: "Letters", href: "/dashboard/letters", icon: Mail },
];

function isActive(pathname: string, href: string) {
  return href === "/dashboard" ? pathname === href : pathname.startsWith(href);
}

function Brand() {
  return (
    <Link href="/" className="flex items-center gap-2.5 rounded-lg px-2 py-1">
      <Image src="/briefinly-favicon.png" alt="" width={28} height={28} />
      <span className="text-[17px] font-semibold tracking-tight text-ink">Briefinly</span>
    </Link>
  );
}

function NavLinks({ layoutId, onNavigate }: { layoutId: string; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Dashboard" className="flex flex-col gap-1">
      {NAV.map(({ label, href, icon: Icon }) => {
        const active = isActive(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors",
              active ? "text-ink" : "text-ink-soft hover:bg-sunk/70 hover:text-ink",
            )}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                className="absolute inset-0 rounded-xl bg-paper shadow-[0_1px_2px_rgba(43,33,24,0.08),0_0_0_1px_rgb(var(--bf-line))]"
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
              />
            )}
            <Icon className="relative h-[18px] w-[18px]" strokeWidth={1.8} />
            <span className="relative">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function UserCard() {
  const { user } = useUser();
  const name = user?.firstName ?? user?.username ?? "";
  const email = user?.primaryEmailAddress?.emailAddress ?? "";
  return (
    <div className="flex items-center gap-3 rounded-xl border border-line bg-paper/60 p-2.5">
      <UserButton afterSignOutUrl="/" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-ink">{name || "Your account"}</p>
        {email && <p className="truncate text-xs text-ink-soft">{email}</p>}
      </div>
      <ModeToggle className="h-9 w-9 shrink-0 rounded-lg border-line bg-transparent text-ink hover:bg-sunk dark:border-line" />
    </div>
  );
}

function WriteButton({ className }: { className?: string }) {
  return (
    <NewLetterDialog>
      <button
        type="button"
        className={cn(
          "flex h-11 items-center justify-center gap-2 rounded-xl bg-ink px-4 text-sm font-medium text-canvas shadow-sm transition-transform hover:-translate-y-px active:translate-y-0",
          className,
        )}
      >
        <PenLine className="h-4 w-4" strokeWidth={2} />
        New letter
      </button>
    </NewLetterDialog>
  );
}

export default function Dashboard({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  // Close the mobile menu after navigating, and on Escape while it's open.
  useEffect(() => setMenuOpen(false), [pathname]);
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const current = NAV.find((n) => isActive(pathname, n.href))?.label ?? "Dashboard";

  return (
    <div className="flex h-[100dvh] w-full overflow-hidden bg-canvas text-ink">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col gap-6 border-r border-line/70 px-4 py-5 md:flex">
        <Brand />
        <WriteButton className="w-full" />
        <NavLinks layoutId="nav-pill-desktop" />
        <div className="flex-1" />
        <UserCard />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile top bar */}
        <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-line/70 px-3 md:hidden">
          <button
            type="button"
            aria-label="Open menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
            className="flex h-11 w-11 items-center justify-center rounded-xl text-ink hover:bg-sunk"
          >
            <Menu className="h-5 w-5" />
          </button>
          <p className="text-[15px] font-semibold">{current}</p>
          <NewLetterDialog>
            <button
              type="button"
              aria-label="New letter"
              className="flex h-11 w-11 items-center justify-center rounded-xl bg-ink text-canvas"
            >
              <PenLine className="h-[18px] w-[18px]" />
            </button>
          </NewLetterDialog>
        </header>

        <main className="min-h-0 flex-1 overflow-y-auto">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-8 sm:py-10"
          >
            {children}
          </motion.div>
        </main>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.div
              key="scrim"
              className="fixed inset-0 z-40 bg-black/40 md:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMenuOpen(false)}
            />
            <motion.aside
              key="drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Menu"
              className="fixed inset-y-0 left-0 z-50 flex w-[min(300px,85vw)] flex-col gap-6 bg-canvas px-4 py-4 shadow-2xl md:hidden"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 380, damping: 38 }}
            >
              <div className="flex items-center justify-between">
                <Brand />
                <button
                  type="button"
                  aria-label="Close menu"
                  onClick={() => setMenuOpen(false)}
                  className="flex h-11 w-11 items-center justify-center rounded-xl hover:bg-sunk"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <NavLinks layoutId="nav-pill-mobile" onNavigate={() => setMenuOpen(false)} />
              <div className="flex-1" />
              <UserCard />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
