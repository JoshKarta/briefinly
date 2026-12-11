"use client";
import { ReactNode, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import LetterForm from "./letter-form";

// Wraps any trigger (button, card…) so it opens the "write a letter" dialog.
export default function NewLetterDialog({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-xl rounded-2xl border-line bg-canvas p-0 text-ink dark:border-line dark:bg-canvas sm:rounded-2xl">
        <DialogHeader className="border-b border-line/70 px-6 pb-4 pt-6 text-left">
          <DialogTitle className="text-xl font-semibold">Write a new letter</DialogTitle>
          <DialogDescription className="text-ink-soft">
            You&apos;ll get a private link to share once it&apos;s sealed.
          </DialogDescription>
        </DialogHeader>
        <div className="px-6 pb-6">
          <LetterForm handleDialog={() => setOpen(false)} />
        </div>
      </DialogContent>
    </Dialog>
  );
}
