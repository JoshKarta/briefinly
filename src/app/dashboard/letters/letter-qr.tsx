"use client";
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, Download, QrCode } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { copyShareLink, shareUrl } from "./letter-utils";

// Dark ink on paper: high contrast so phone cameras read it reliably.
const QR_OPTIONS = {
  errorCorrectionLevel: "M" as const,
  margin: 2,
  width: 1024,
  color: { dark: "#2B2118", light: "#FFFDF8" },
};

function fileName(title: string) {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return `briefinly-${slug || "letter"}-qr.png`;
}

export default function LetterQr({
  letterId,
  title,
}: {
  letterId: string;
  title: string;
}) {
  const [open, setOpen] = useState(false);
  const [png, setPng] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const [copied, setCopied] = useState(false);
  const url = shareUrl(letterId);
  const name = title.trim().replace(/[\s,.;:!?]+$/, "") || "Untitled";

  // Generate only when the dialog opens.
  useEffect(() => {
    if (!open || png) return;
    let cancelled = false;
    QRCode.toDataURL(url, QR_OPTIONS)
      .then((data) => !cancelled && setPng(data))
      .catch(() => !cancelled && setError(true));
    return () => {
      cancelled = true;
    };
  }, [open, png, url]);

  const copy = async () => {
    if (await copyShareLink(letterId)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          type="button"
          aria-label="Show QR code"
          title="QR code"
          className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-soft transition-colors hover:bg-sunk hover:text-ink active:bg-sunk"
        >
          <QrCode className="h-4 w-4" />
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-sm rounded-2xl border-line bg-canvas p-6 text-ink dark:border-line dark:bg-canvas sm:rounded-2xl">
        <DialogHeader className="text-left">
          <DialogTitle className="text-xl font-semibold">QR code</DialogTitle>
          <DialogDescription className="text-ink-soft">
            Scanning it opens “{name}”. Print it on a card or show it on your
            phone.
          </DialogDescription>
        </DialogHeader>

        <div className="relative mx-auto aspect-square w-full max-w-[280px] overflow-hidden rounded-2xl border border-line bg-[#FFFDF8] p-3 shadow-[0_14px_30px_-16px_rgba(43,33,24,0.35)]">
          <AnimatePresence mode="wait">
            {png ? (
              <motion.img
                key="qr"
                src={png}
                alt={`QR code linking to the letter “${name}”`}
                className="h-full w-full [image-rendering:pixelated]"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              />
            ) : error ? (
              <p
                key="err"
                className="flex h-full items-center justify-center text-center text-sm text-seal"
              >
                Couldn&apos;t make the QR code. Please try again.
              </p>
            ) : (
              <motion.div
                key="load"
                className="h-full w-full animate-pulse rounded-xl bg-sunk"
              />
            )}
          </AnimatePresence>
        </div>

        <p className="truncate text-center text-xs text-ink-soft" title={url}>
          {url}
        </p>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={copy}
            className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-line text-sm font-medium text-ink transition-colors hover:bg-sunk active:bg-sunk"
          >
            {copied ? (
              <Check className="h-4 w-4 text-seal" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
            {copied ? "Copied" : "Copy link"}
          </button>
          <a
            href={png ?? undefined}
            download={fileName(title)}
            aria-disabled={!png}
            onClick={(e) => !png && e.preventDefault()}
            className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-ink text-sm font-medium text-canvas transition-opacity hover:opacity-90 aria-disabled:pointer-events-none aria-disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            Download PNG
          </a>
        </div>
      </DialogContent>
    </Dialog>
  );
}
