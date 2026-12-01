// Types and Database-Driven Data Access for DRM-Protected HTML Ebooks
/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  getEbooksFromSupabase,
  upsertEbookToSupabase,
  deleteEbookFromSupabase,
  getEbookPurchasesFromSupabase,
  upsertEbookPurchaseToSupabase,
  deleteEbookPurchaseFromSupabase,
} from "./supabase";

export interface EbookChapter {
  id: string;
  title: string;
  order: number;
  readTimeMinutes: number;
  isFreePreview?: boolean;
  htmlContent: string;
}

export interface Ebook {
  id: string;
  title: string;
  author: string;
  authorTitle: string;
  courseCode: string;
  category: "Textbooks" | "Lab Manuals" | "Monographs" | "Lecture Series";
  description: string;
  coverGradient: string;
  coverIcon: string;
  price: number;
  publishedDate: string;
  totalPages: number;
  chapters: EbookChapter[];
  previewChapterId: string;
}

export interface EbookPurchase {
  id: string;
  userId: string;
  ebookId: string;
  purchasedAt: string;
  amount: number;
  reference: string;
}

export interface UserDevice {
  deviceId: string;
  userId: string;
  deviceName: string;
  deviceType?: "desktop" | "mobile" | "tablet";
  ipAddress?: string;
  registeredAt: string;
  lastActiveAt: string;
}

const EBOOK_PURCHASES_KEY = "gardialab_ebook_purchases_v1";
const SYNCED_EBOOKS_KEY = "gardialab_synced_ebooks_v1";

/**
 * Returns locally cached ebooks previously synced from Supabase (for instant render & offline reading).
 */
export function getAllEbooks(): Ebook[] {
  if (typeof window === "undefined") return [];
  try {
    const syncedRaw = localStorage.getItem(SYNCED_EBOOKS_KEY);
    if (syncedRaw) {
      const parsed = JSON.parse(syncedRaw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return [];
}

/**
 * Fetches the authoritative Ebooks catalog from Supabase and refreshes the local offline cache.
 */
export async function syncEbooksWithSupabase(): Promise<Ebook[]> {
  try {
    const remoteBooks = await getEbooksFromSupabase();
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(SYNCED_EBOOKS_KEY, JSON.stringify(remoteBooks));
      } catch {
        // ignore storage quota
      }
    }
    return remoteBooks;
  } catch {
    return getAllEbooks();
  }
}

/**
 * Publishes a new Ebook (or updates an existing one) in Supabase and updates local cache.
 */
export async function publishEbook(ebook: Ebook): Promise<boolean> {
  if (typeof window !== "undefined") {
    try {
      const current = getAllEbooks();
      const updated = [ebook, ...current.filter((b) => b.id !== ebook.id)];
      localStorage.setItem(SYNCED_EBOOKS_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
  }
  return upsertEbookToSupabase(ebook);
}

/**
 * Deletes an Ebook from Supabase and removes it from local cache.
 */
export async function deleteEbook(ebookId: string): Promise<boolean> {
  if (typeof window !== "undefined") {
    try {
      const current = getAllEbooks();
      localStorage.setItem(
        SYNCED_EBOOKS_KEY,
        JSON.stringify(current.filter((b) => b.id !== ebookId)),
      );
    } catch {
      // ignore
    }
  }
  return deleteEbookFromSupabase(ebookId);
}

export function getStoredEbookPurchases(): EbookPurchase[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(EBOOK_PURCHASES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveEbookPurchase(purchase: EbookPurchase, syncRemote = true): void {
  if (typeof window !== "undefined") {
    const current = getStoredEbookPurchases();
    const updated = [
      purchase,
      ...current.filter(
        (p) => p.id !== purchase.id && !(p.userId === purchase.userId && p.ebookId === purchase.ebookId),
      ),
    ];
    localStorage.setItem(EBOOK_PURCHASES_KEY, JSON.stringify(updated));
  }
  if (syncRemote) {
    const book = getEbookById(purchase.ebookId);
    void upsertEbookPurchaseToSupabase(purchase, book);
  }
}

/**
 * Synchronizes Ebook Purchases / Admin Grants from Supabase into local cache.
 */
export async function syncEbookPurchasesWithSupabase(
  userId?: string,
): Promise<EbookPurchase[]> {
  try {
    const remote = await getEbookPurchasesFromSupabase(userId);
    if (typeof window !== "undefined") {
      if (!userId) {
        localStorage.setItem(EBOOK_PURCHASES_KEY, JSON.stringify(remote));
        return remote;
      } else {
        const local = getStoredEbookPurchases().filter((p) => p.userId !== userId);
        const merged = [...remote, ...local];
        localStorage.setItem(EBOOK_PURCHASES_KEY, JSON.stringify(merged));
        return remote;
      }
    }
    return remote;
  } catch {
    const local = getStoredEbookPurchases();
    return userId ? local.filter((p) => p.userId === userId) : local;
  }
}

export async function revokeEbookPurchase(purchaseId: string): Promise<boolean> {
  if (typeof window !== "undefined") {
    const filtered = getStoredEbookPurchases().filter((p) => p.id !== purchaseId);
    localStorage.setItem(EBOOK_PURCHASES_KEY, JSON.stringify(filtered));
  }
  return deleteEbookPurchaseFromSupabase(purchaseId);
}

export function getEbookById(ebookId: string): Ebook | undefined {
  return getAllEbooks().find((b) => b.id === ebookId);
}

export function isEbookPurchased(ebookId: string, userId: string, user?: any): boolean {
  // 1. Administrators have full review access
  if (user?.role === "admin") {
    return true;
  }

  // 2. Direct Ebook purchase / admin license grant check
  const purchases = getStoredEbookPurchases();
  if (purchases.some((p) => p.ebookId === ebookId && p.userId === userId)) {
    return true;
  }

  // 3. Approved course subscription match check
  const book = getEbookById(ebookId);
  if (book && book.courseCode && Array.isArray(user?.approvedCourses)) {
    const prefix = book.courseCode.trim().split(/[\s-]/)[0]?.toLowerCase();
    if (
      prefix &&
      user.approvedCourses.some((c: string) => c.toLowerCase().includes(prefix))
    ) {
      return true;
    }
  }

  return false;
}

export function hasPurchasedEbook(userId: string, ebookId: string, user?: any): boolean {
  return isEbookPurchased(ebookId, userId, user);
}

export function recordEbookPurchase(userId: string, ebookId: string, amount: number): EbookPurchase {
  const purchase: EbookPurchase = {
    id: `ep_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    userId,
    ebookId,
    purchasedAt: new Date().toISOString(),
    amount,
    reference: `REF-EBK-${Math.floor(100000 + Math.random() * 900000)}`,
  };
  saveEbookPurchase(purchase, true);
  return purchase;
}
