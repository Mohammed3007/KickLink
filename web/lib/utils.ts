import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(cents: number): string {
  if (cents === 0) return "Free";
  return `$${(cents / 100).toFixed(2)}`;
}

/**
 * IANA zone game times are entered and shown in. Organizers type local wall
 * times and everyone sees them the same way, wherever their device is.
 */
export const APP_TIME_ZONE =
  process.env.NEXT_PUBLIC_APP_TIME_ZONE || "America/Toronto";

/** Short zone label for the UI, e.g. "EDT" or "EST". */
export function timeZoneLabel(d: Date = new Date()): string {
  return (
    new Intl.DateTimeFormat("en-CA", { timeZone: APP_TIME_ZONE, timeZoneName: "short" })
      .formatToParts(d)
      .find((part) => part.type === "timeZoneName")?.value ?? APP_TIME_ZONE
  );
}

const COLORS = [
  "#6E3BD8", "#2666D6", "#12915A", "#D85A18", "#CF3A40",
  "#B7790E", "#0E8A86", "#8E44AD", "#C2185B", "#00796B",
];

export function avatarColor(seed: string): string {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return COLORS[h % COLORS.length];
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/** "Sun, Jun 14 · 8:00 PM" */
export function formatGameDate(d: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: APP_TIME_ZONE,
  }).format(d);
}

/** Include the year so annual membership expiry cannot look like today. */
export function formatMembershipDate(d: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: APP_TIME_ZONE,
  }).format(d);
}

export function formatTime(d: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: APP_TIME_ZONE,
  }).format(d);
}

export function formatDateChipParts(d: Date) {
  const weekday = new Intl.DateTimeFormat("en-CA", {
    weekday: "short",
    timeZone: APP_TIME_ZONE,
  })
    .format(d)
    .toUpperCase();
  const day = new Intl.DateTimeFormat("en-CA", {
    day: "numeric",
    timeZone: APP_TIME_ZONE,
  }).format(d);
  const month = new Intl.DateTimeFormat("en-CA", {
    month: "short",
    timeZone: APP_TIME_ZONE,
  })
    .format(d)
    .toUpperCase();

  return { weekday, day, month };
}

/** Compact relative time, e.g. "2h ago", "3d ago" */
export function timeAgo(d: Date): string {
  const s = Math.floor((Date.now() - d.getTime()) / 1000);
  if (s < 60) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const days = Math.floor(h / 24);
  if (days < 7) return `${days}d ago`;
  return new Intl.DateTimeFormat("en-CA", {
    month: "short",
    day: "numeric",
    timeZone: APP_TIME_ZONE,
  }).format(d);
}
