import { toast } from "sonner";

export function shareUrl(letterId: string) {
  const base =
    process.env.NEXT_PUBLIC_BASE_URL ||
    (typeof window !== "undefined" ? window.location.origin : "");
  return `${base}/share/${letterId}`;
}

export async function copyShareLink(letterId: string) {
  try {
    await navigator.clipboard.writeText(shareUrl(letterId));
    toast.success("Link copied — send it to your reader.");
    return true;
  } catch {
    toast.error("Couldn't copy the link.");
    return false;
  }
}

export function greetingFor(date: Date) {
  const h = date.getHours();
  if (h < 5) return "Good night";
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}
