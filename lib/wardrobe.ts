import type { OutfitResult, SavedLook } from "@/types";

const STORAGE_KEY = "styleai_wardrobe";
const MAX_LOOKS = 50;

type SaveResult =
  | { ok: true; savedLook: SavedLook }
  | { ok: false; reason: "quota_exceeded" | "unavailable" };

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function isSavedLook(value: unknown): value is SavedLook {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === "string" &&
    typeof v.savedAt === "string" &&
    !!v.outfit &&
    typeof v.outfit === "object"
  );
}

function generateId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `look_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export function readWardrobe(): SavedLook[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isSavedLook);
  } catch {
    return [];
  }
}

export function saveLook(outfit: OutfitResult): SaveResult {
  if (!isBrowser()) return { ok: false, reason: "unavailable" };
  const current = readWardrobe();
  if (current.length >= MAX_LOOKS) {
    return { ok: false, reason: "quota_exceeded" };
  }
  const savedLook: SavedLook = {
    id: generateId(),
    outfit,
    savedAt: new Date().toISOString(),
  };
  const next = [savedLook, ...current];
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    return { ok: true, savedLook };
  } catch {
    return { ok: false, reason: "quota_exceeded" };
  }
}

export function deleteLook(id: string): boolean {
  if (!isBrowser()) return false;
  const current = readWardrobe();
  const next = current.filter((l) => l.id !== id);
  if (next.length === current.length) return false;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    return true;
  } catch {
    return false;
  }
}

export function clearWardrobe(): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* no-op */
  }
}
