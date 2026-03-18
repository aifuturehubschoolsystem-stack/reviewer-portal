import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { formatDistanceToNow, differenceInMinutes, differenceInDays, format } from "date-fns";

// ─── 1. cn ────────────────────────────────────────────

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

// ─── 2. formatRelativeTime ────────────────────────────

export function formatRelativeTime(date: Date | string): string {
  try {
    const d = typeof date === "string" ? new Date(date) : date;
    if (isNaN(d.getTime())) return "unknown";
    return formatDistanceToNow(d, { addSuffix: true });
  } catch {
    return "unknown";
  }
}

// ─── 3. formatDateTime ────────────────────────────────

export function formatDateTime(date: Date | string | null): string {
  if (!date) return "—";
  try {
    const d = typeof date === "string" ? new Date(date) : date;
    if (isNaN(d.getTime())) return "—";
    return format(d, "MMM d, yyyy 'at' h:mm a");
  } catch {
    return "—";
  }
}

// ─── 4. formatDate ────────────────────────────────────

export function formatDate(date: Date | string | null): string {
  if (!date) return "—";
  try {
    const d = typeof date === "string" ? new Date(date) : date;
    if (isNaN(d.getTime())) return "—";
    return format(d, "MMM d, yyyy");
  } catch {
    return "—";
  }
}

// ─── 5. formatTime ────────────────────────────────────

export function formatTime(date: Date | string | null): string {
  if (!date) return "—";
  try {
    const d = typeof date === "string" ? new Date(date) : date;
    if (isNaN(d.getTime())) return "—";
    return format(d, "h:mm a");
  } catch {
    return "—";
  }
}

// ─── 6. formatDuration ────────────────────────────────

export function formatDuration(
  checkIn: Date | string | null,
  checkOut: Date | string | null
): string {
  if (!checkIn || !checkOut) return "—";
  try {
    const start = typeof checkIn === "string" ? new Date(checkIn) : checkIn;
    const end = typeof checkOut === "string" ? new Date(checkOut) : checkOut;
    if (isNaN(start.getTime()) || isNaN(end.getTime())) return "—";

    const totalMinutes = differenceInMinutes(end, start);
    if (totalMinutes < 0) return "—";

    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    if (hours === 0) return `${minutes}m`;
    return `${hours}h ${minutes}m`;
  } catch {
    return "—";
  }
}

// ─── 7. getInitials ───────────────────────────────────

export function getInitials(name: string | null | undefined): string {
  if (!name || name.trim().length === 0) return "??";
  const words = name.trim().split(/\s+/);
  if (words.length === 1) {
    return words[0].substring(0, 2).toUpperCase();
  }
  return (words[0][0] + words[1][0]).toUpperCase();
}

// ─── 8. getAvatarColor ────────────────────────────────

const AVATAR_GRADIENTS = [
  "from-violet-500 to-purple-600",
  "from-indigo-500 to-blue-600",
  "from-teal-500 to-cyan-600",
  "from-emerald-500 to-green-600",
  "from-rose-500 to-pink-600",
  "from-amber-500 to-orange-600",
  "from-blue-500 to-indigo-600",
  "from-fuchsia-500 to-violet-600",
] as const;

export function getAvatarColor(name: string | null | undefined): string {
  if (!name || name.trim().length === 0) return AVATAR_GRADIENTS[0];
  const charSum = name.split("").reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return AVATAR_GRADIENTS[charSum % AVATAR_GRADIENTS.length];
}

// ─── 9. isTrialExpired ────────────────────────────────

export function isTrialExpired(trialEndsAt: Date | string | null): boolean {
  if (!trialEndsAt) return true;
  const d = typeof trialEndsAt === "string" ? new Date(trialEndsAt) : trialEndsAt;
  return d < new Date();
}

// ─── 10. isTrialActive ────────────────────────────────

export function isTrialActive(trialEndsAt: Date | string | null): boolean {
  if (!trialEndsAt) return false;
  const d = typeof trialEndsAt === "string" ? new Date(trialEndsAt) : trialEndsAt;
  return d > new Date();
}

// ─── 11. getDaysUntilExpiry ───────────────────────────

export function getDaysUntilExpiry(trialEndsAt: Date | string | null): number {
  if (!trialEndsAt) return 0;
  const d = typeof trialEndsAt === "string" ? new Date(trialEndsAt) : trialEndsAt;
  return differenceInDays(d, new Date());
}

// ─── 12. getTrialStatus ──────────────────────────────

export function getTrialStatus(user: {
  isPremium: boolean;
  trialEndsAt: Date | string | null;
}): "premium" | "trial_active" | "trial_expired" | "no_trial" {
  if (user.isPremium) return "premium";
  if (user.trialEndsAt && isTrialActive(user.trialEndsAt)) return "trial_active";
  if (user.trialEndsAt && isTrialExpired(user.trialEndsAt)) return "trial_expired";
  return "no_trial";
}

// ─── 13. getGreeting ──────────────────────────────────

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

// ─── 14. truncate ─────────────────────────────────────

export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.substring(0, maxLength - 3) + "...";
}

// ─── 15. isValidUrl ───────────────────────────────────

export function isValidUrl(str: string): boolean {
  try {
    const url = new URL(str);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

// ─── 16. isTikTokUrl ──────────────────────────────────

export function isTikTokUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.hostname.includes("tiktok.com");
  } catch {
    return false;
  }
}

// ─── 17. isYouTubeUrl ─────────────────────────────────

export function isYouTubeUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return (
      parsed.hostname.includes("youtube.com") ||
      parsed.hostname.includes("youtu.be")
    );
  } catch {
    return false;
  }
}
