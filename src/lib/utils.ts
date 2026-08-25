import { format, differenceInDays, parseISO, isValid } from "date-fns";

type MaybeDate = string | Date | null | undefined;

function toDate(value: MaybeDate): Date | null {
  if (!value) return null;
  if (value instanceof Date) return isValid(value) ? value : null;
  try {
    const d = parseISO(value);
    return isValid(d) ? d : null;
  } catch {
    return null;
  }
}

export function formatDate(value: MaybeDate): string {
  const d = toDate(value);
  if (!d) return "—";
  return format(d, "dd MMM yyyy");
}

export function toDateInputValue(value: MaybeDate): string {
  const d = toDate(value);
  if (!d) return "";
  return format(d, "yyyy-MM-dd");
}

export function daysUntil(value: MaybeDate): number | null {
  const d = toDate(value);
  if (!d) return null;
  return differenceInDays(d, new Date());
}

export function formatINR(value: number | string): string {
  const n = typeof value === "string" ? Number(value) : value;
  if (!Number.isFinite(n)) return "₹0.00";
  return "₹" + n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function expiryStatus(value: MaybeDate): "expired" | "soon" | "ok" | "unknown" {
  const days = daysUntil(value);
  if (days === null) return "unknown";
  if (days < 0) return "expired";
  if (days <= 60) return "soon";
  return "ok";
}
