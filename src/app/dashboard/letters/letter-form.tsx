"use client";
import FormInput from "@/components/FormInput";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useUser } from "@clerk/nextjs";
import { useMutation } from "convex/react";
import { AnimatePresence, motion } from "framer-motion";
import { FormEvent, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { api } from "../../../../convex/_generated/api";
import { v4 as uuidV4 } from "uuid";

const reveal = {
  initial: { opacity: 0, height: 0 },
  animate: { opacity: 1, height: "auto" },
  exit: { opacity: 0, height: 0 },
  transition: { duration: 0.25, ease: [0.22, 1, 0.36, 1] },
};

function OptionCheckbox({
  id,
  label,
  description,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label
      htmlFor={id}
      className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-paper p-3 transition-colors hover:bg-sunk/60 has-[:checked]:border-kraft has-[:checked]:bg-kraft/10"
    >
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[#b7794a]"
      />
      <span className="flex flex-col gap-0.5">
        <span className="text-sm font-medium text-ink">{label}</span>
        <span className="text-xs text-ink-soft">
          {description}
        </span>
      </span>
    </label>
  );
}

export default function LetterForm({
  handleDialog,
}: {
  handleDialog: () => void;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [loading, setLoading] = useState(false);
  const [confettiType, setConfettiType] = useState<string>("basic");
  const [confettiEnabled, setConfettiEnabled] = useState(false);
  const [showName, setShowName] = useState(true);
  const [showDate, setShowDate] = useState(true);
  const [allowReplies, setAllowReplies] = useState(true);
  const [senderName, setSenderName] = useState("");
  const { user } = useUser();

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
    setLoading(true);

    try {
      const formData = new FormData(e.currentTarget);

      await createLetter({
        title: formData.get("title") as string,
        text: formData.get("text") as string,
        user_id: user.id,
        confetti: confettiEnabled,
        confetti_type: confettiType,
        confetti_emoji:
          confettiType === "custom"
            ? (formData.get("confetti-emoji") as string)
            : "",
        letter_id: uuidV4(),
        user_email: user.primaryEmailAddress?.emailAddress ?? "",
        sender_name: showName ? senderName : undefined,
        show_name: showName,
        show_date: showDate,
        allow_replies: allowReplies,
      });

      formRef.current?.reset();
      toast.success(`Letter created successfully`);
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
      className="mt-4 flex max-h-[68dvh] flex-col gap-4 overflow-y-auto px-1 pb-1"
    >
      <FormInput name="title">
        <Input type="text" name="title" placeholder="Dear Jane" required />
      </FormInput>
      <FormInput name="text">
        <Textarea
          name="text"
          placeholder="I love Twix Chocolate"
          className="min-h-[120px]"
          required
        />
      </FormInput>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-medium text-ink">
          What the reader sees
        </legend>
        <OptionCheckbox
          id="show-name"
          label="Sign with my name"
          description="Your name appears on the envelope and under the letter."
          checked={showName}
          onChange={setShowName}
        />
        <AnimatePresence initial={false}>
          {showName && (
            <motion.div {...reveal} className="overflow-hidden">
              <div className="px-1 pb-1 pt-1">
                <FormInput name="Signed as">
                  <Input
                    type="text"
                    name="sender-name"
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="Your name"
                    maxLength={80}
                  />
                </FormInput>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <OptionCheckbox
          id="show-date"
          label="Show the date"
          description="The day you wrote it appears on the postmark and letter."
          checked={showDate}
          onChange={setShowDate}
        />
        <OptionCheckbox
          id="allow-replies"
          label="Let them write back"
          description="The reader can send you a reply, which shows up here."
          checked={allowReplies}
          onChange={setAllowReplies}
        />
      </fieldset>

      <div className="grid grid-cols-6 gap-4">
        <FormInput name="confetti">
          <Switch
            checked={confettiEnabled}
            onCheckedChange={setConfettiEnabled}
          />
        </FormInput>
        <FormInput name="confetti Type" className="col-span-3">
          <Select
            name="confetti_type"
            onValueChange={(value) => setConfettiType(value)}
            disabled={!confettiEnabled}
          >
            <SelectTrigger className="flex-1">
              <SelectValue placeholder="Basic" />
            </SelectTrigger>
            <SelectContent>
              {["basic", "stars", "custom"].map((item, i) => (
                <SelectItem value={item} key={i} className="capitalize">
                  {item}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormInput>

        <AnimatePresence initial={false}>
          {confettiType === "custom" && confettiEnabled && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="col-span-2"
            >
              <FormInput name="Confetti emoji">
                <Input type="text" name="confetti-emoji" placeholder="🦄" />
              </FormInput>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <Button
        type="submit"
        disabled={loading || !user}
        className="h-11 rounded-xl bg-ink text-canvas hover:bg-ink/90"
      >
        {loading ? "Sealing…" : "Save"}
      </Button>
    </form>
  );
}
