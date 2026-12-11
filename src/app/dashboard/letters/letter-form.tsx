"use client";
import {
  FormEvent,
  ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { useUser } from "@clerk/nextjs";
import { useMutation } from "convex/react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Ban,
  CalendarDays,
  Check,
  MessageCircle,
  PartyPopper,
  PenLine,
  Smile,
  Star,
} from "lucide-react";
import { toast } from "sonner";
import { v4 as uuidV4 } from "uuid";
import { api } from "../../../../convex/_generated/api";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;

const reveal = {
  initial: { opacity: 0, height: 0 },
  animate: { opacity: 1, height: "auto" },
  exit: { opacity: 0, height: 0 },
  transition: { duration: 0.25, ease: EASE },
};

// One look for every text field: paper surface, soft border, kraft focus ring.
const fieldClass =
  "w-full rounded-xl border border-line bg-paper px-3.5 text-base text-ink shadow-[inset_0_1px_2px_rgba(43,33,24,0.05)] outline-none transition-[border-color,box-shadow] placeholder:text-ink-soft/60 hover:border-ink-soft/40 focus:border-kraft focus:ring-4 focus:ring-kraft/20 sm:text-[15px]";

function Field({
  label,
  htmlFor,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={htmlFor} className="text-sm font-medium text-ink">
          {label}
        </label>
        {hint && <span className="text-xs text-ink-soft">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

// A checkbox drawn as a card: the whole card is the label, the real input stays for keyboard and screen readers.
function OptionCard({
  icon,
  title,
  description,
  checked,
  onChange,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  const id = useId();
  return (
    <label
      htmlFor={id}
      className={cn(
        // Phone: a slim row (icon, text, check). Wider: a small card with the check in the corner.
        "group relative flex cursor-pointer items-center gap-3 rounded-2xl border p-3 transition-[border-color,background-color,box-shadow,transform] duration-200 active:scale-[0.98] sm:flex-col sm:items-start sm:gap-2 sm:p-3.5",
        "has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-kraft/25",
        checked
          ? "border-seal/60 bg-seal/[0.06] shadow-[0_8px_20px_-14px_rgb(var(--bf-seal))]"
          : "border-line bg-paper hover:-translate-y-0.5 hover:border-ink-soft/40",
      )}
    >
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="sr-only"
      />
      <span
        className={cn(
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors",
          checked
            ? "bg-seal text-paper"
            : "bg-sunk text-ink-soft group-hover:text-ink",
        )}
      >
        {icon}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-sm font-semibold text-ink">{title}</span>
        <span className="text-xs leading-snug text-ink-soft">
          {description}
        </span>
      </span>
      <span
        aria-hidden
        className={cn(
          "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-[1.5px] transition-colors sm:absolute sm:right-3.5 sm:top-3.5",
          checked ? "border-seal bg-seal text-paper" : "border-line bg-paper",
        )}
      >
        <AnimatePresence initial={false}>
          {checked && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 25 }}
            >
              <Check className="h-3 w-3" strokeWidth={3.2} />
            </motion.span>
          )}
        </AnimatePresence>
      </span>
    </label>
  );
}

const CONFETTI = [
  { id: "none", label: "None", icon: Ban },
  { id: "basic", label: "Classic", icon: PartyPopper },
  { id: "stars", label: "Stars", icon: Star },
  { id: "custom", label: "Emoji", icon: Smile },
] as const;
type ConfettiChoice = (typeof CONFETTI)[number]["id"];

export default function LetterForm({
  handleDialog,
}: {
  handleDialog: () => void;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [loading, setLoading] = useState(false);
  const [confetti, setConfetti] = useState<ConfettiChoice>("none");
  const [emoji, setEmoji] = useState("");
  const [showName, setShowName] = useState(true);
  const [showDate, setShowDate] = useState(true);
  const [allowReplies, setAllowReplies] = useState(true);
  const [senderName, setSenderName] = useState("");
  const { user } = useUser();
  const uid = useId();

  // Prefill the signature once, when Clerk has loaded the user.
  const prefilled = useRef(false);
  useEffect(() => {
    if (user && !prefilled.current) {
      prefilled.current = true;
      setSenderName(user.firstName ?? user.username ?? "");
    }
  }, [user]);

  const createLetter = useMutation(api.letters.createLetter);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return;
    if (confetti === "custom" && !emoji.trim()) {
      toast.error("Pick an emoji for the confetti, or choose another style.");
      return;
    }
    setLoading(true);

    try {
      const formData = new FormData(e.currentTarget);

      await createLetter({
        title: formData.get("title") as string,
        text: formData.get("text") as string,
        user_id: user.id,
        confetti: confetti !== "none",
        confetti_type: confetti === "none" ? "basic" : confetti,
        confetti_emoji: confetti === "custom" ? emoji.trim() : "",
        letter_id: uuidV4(),
        user_email: user.primaryEmailAddress?.emailAddress ?? "",
        sender_name: showName ? senderName : undefined,
        show_name: showName,
        show_date: showDate,
        allow_replies: allowReplies,
      });

      formRef.current?.reset();
      toast.success("Letter sealed. Copy the link from your letters.");
      handleDialog();
    } catch (error) {
      toast.error("Something went wrong. Please try again later");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      className="mt-4 flex max-h-[68dvh] flex-col gap-6 overflow-y-auto px-1 pb-1"
    >
      <div className="flex flex-col gap-4">
        <Field label="Greeting" htmlFor={`${uid}-title`}>
          <input
            id={`${uid}-title`}
            name="title"
            type="text"
            required
            maxLength={120}
            placeholder="Dear Jane,"
            className={cn(fieldClass, "h-12 font-hand !text-[22px]")}
          />
        </Field>
        <Field label="Your letter" htmlFor={`${uid}-text`}>
          {/* Faint ruled lines so it feels like writing on paper */}
          <textarea
            id={`${uid}-text`}
            name="text"
            required
            rows={6}
            placeholder="I keep thinking about…"
            className={cn(
              fieldClass,
              "min-h-[168px] resize-y py-2 font-hand text-[21px] leading-8 sm:text-[21px]",
              "bg-[linear-gradient(transparent_31px,rgb(var(--bf-line)/0.7)_31px,rgb(var(--bf-line)/0.7)_32px)] bg-[length:100%_32px] bg-local",
            )}
          />
        </Field>
      </div>

      <fieldset className="flex flex-col gap-2.5">
        <legend className="mb-2.5 text-sm font-medium text-ink">
          What the reader sees
        </legend>
        <div className="grid gap-2.5 sm:grid-cols-3">
          <OptionCard
            icon={<PenLine className="h-[18px] w-[18px]" />}
            title="Sign it"
            description="Your name on the envelope"
            checked={showName}
            onChange={setShowName}
          />
          <OptionCard
            icon={<CalendarDays className="h-[18px] w-[18px]" />}
            title="Show date"
            description="On the postmark and letter"
            checked={showDate}
            onChange={setShowDate}
          />
          <OptionCard
            icon={<MessageCircle className="h-[18px] w-[18px]" />}
            title="Replies"
            description="Let them write back"
            checked={allowReplies}
            onChange={setAllowReplies}
          />
        </div>
        <AnimatePresence initial={false}>
          {showName && (
            <motion.div {...reveal} className="overflow-hidden">
              <div className="px-0.5 pt-1.5">
                <Field label="Signed as" htmlFor={`${uid}-name`}>
                  <input
                    id={`${uid}-name`}
                    type="text"
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="Your name"
                    maxLength={80}
                    className={cn(fieldClass, "h-11")}
                  />
                </Field>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </fieldset>

      <fieldset className="flex flex-col gap-2.5">
        <legend className="mb-2.5 text-sm font-medium text-ink">
          Confetti when it opens
        </legend>
        <div role="radiogroup" className="grid grid-cols-4 gap-2">
          {CONFETTI.map(({ id, label, icon: Icon }) => {
            const active = confetti === id;
            return (
              <label
                key={id}
                className={cn(
                  "relative flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border px-1 py-3 text-xs font-medium transition-[border-color,background-color,color,transform] duration-200 active:scale-95 has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-kraft/25",
                  active
                    ? "border-seal/60 bg-seal/[0.06] text-seal"
                    : "border-line bg-paper text-ink-soft hover:border-ink-soft/40 hover:text-ink",
                )}
              >
                <input
                  type="radio"
                  name="confetti_choice"
                  value={id}
                  checked={active}
                  onChange={() => setConfetti(id)}
                  className="sr-only"
                />
                <motion.span
                  animate={
                    active
                      ? { rotate: [0, -12, 10, 0], scale: [1, 1.15, 1] }
                      : {}
                  }
                  transition={{ duration: 0.45 }}
                >
                  <Icon className="h-5 w-5" strokeWidth={1.8} />
                </motion.span>
                {label}
              </label>
            );
          })}
        </div>
        <AnimatePresence initial={false}>
          {confetti === "custom" && (
            <motion.div {...reveal} className="overflow-hidden">
              <div className="px-0.5 pt-1.5">
                <Field
                  label="Which emoji?"
                  htmlFor={`${uid}-emoji`}
                  hint="One or two work best"
                >
                  <input
                    id={`${uid}-emoji`}
                    type="text"
                    value={emoji}
                    onChange={(e) => setEmoji(e.target.value)}
                    placeholder="🦄"
                    maxLength={8}
                    className={cn(fieldClass, "h-11 !text-xl")}
                  />
                </Field>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </fieldset>

      <button
        type="submit"
        disabled={loading || !user}
        className="group flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-ink text-[15px] font-semibold text-canvas transition-[transform,opacity] hover:-translate-y-0.5 active:translate-y-0 disabled:pointer-events-none disabled:opacity-60"
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-seal font-hand text-sm font-bold text-paper transition-transform group-hover:rotate-12">
          B
        </span>
        {loading ? "Sealing…" : "Seal letter"}
      </button>
    </form>
  );
}
