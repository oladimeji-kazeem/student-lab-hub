// Encrypted Local Storage for Offline Ebook Reading
import type { EbookChapter } from "./ebook-data";

const OFFLINE_EBOOKS_INDEX_KEY = "gardialab_offline_ebooks_manifest_v1";
const OFFLINE_CHAPTER_PREFIX = "gardialab_offline_ch_enc_";

// Generates an obfuscation key derived from current device and app salt
function getCipherKey(ebookId: string): string {
  return `gardia_${ebookId}_${typeof window !== "undefined" ? window.location.host : "app"}`;
}

// Simple reversible base64/XOR cipher for local storage obfuscation
function obfuscateText(text: string, key: string): string {
  try {
    let result = "";
    for (let i = 0; i < text.length; i++) {
      result += String.fromCharCode(text.charCodeAt(i) ^ key.charCodeAt(i % key.length));
    }
    return btoa(encodeURIComponent(result));
  } catch {
    return btoa(encodeURIComponent(text));
  }
}

function deobfuscateText(encoded: string, key: string): string {
  try {
    const text = decodeURIComponent(atob(encoded));
    let result = "";
    for (let i = 0; i < text.length; i++) {
      result += String.fromCharCode(text.charCodeAt(i) ^ key.charCodeAt(i % key.length));
    }
    return result;
  } catch {
    return "";
  }
}

export interface OfflineEbookManifest {
  ebookId: string;
  savedAt: string;
  chapterCount: number;
  totalSizeEstimated: string;
}

export function getOfflineManifest(): OfflineEbookManifest[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(OFFLINE_EBOOKS_INDEX_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function isEbookSavedOffline(ebookId: string, _userId?: string): boolean {
  if (typeof window === "undefined") return false;
  const manifest = getOfflineManifest();
  return manifest.some((m) => m.ebookId === ebookId);
}

/**
 * Saves all chapters of an ebook to encrypted local browser storage for offline reading.
 */
export function saveEbookForOffline(
  ebookIdOrUserId: string,
  ebookOrChapters: any,
  maybeChapters?: EbookChapter[]
): boolean {
  if (typeof window === "undefined") return false;
  try {
    const ebookId = typeof ebookOrChapters === "object" && ebookOrChapters?.id ? ebookOrChapters.id : ebookIdOrUserId;
    const chapters: EbookChapter[] = maybeChapters || (Array.isArray(ebookOrChapters) ? ebookOrChapters : ebookOrChapters?.chapters || []);

    const key = getCipherKey(ebookId);

    // Save encrypted chapters individually
    chapters.forEach((ch) => {
      const encrypted = obfuscateText(JSON.stringify(ch), key);
      localStorage.setItem(`${OFFLINE_CHAPTER_PREFIX}${ebookId}_${ch.id}`, encrypted);
    });

    // Update manifest
    const manifest = getOfflineManifest().filter((m) => m.ebookId !== ebookId);
    manifest.push({
      ebookId,
      savedAt: new Date().toISOString(),
      chapterCount: chapters.length,
      totalSizeEstimated: `${(JSON.stringify(chapters).length / 1024).toFixed(1)} KB`,
    });

    localStorage.setItem(OFFLINE_EBOOKS_INDEX_KEY, JSON.stringify(manifest));
    return true;
  } catch (err) {
    console.error("Failed to save ebook offline:", err);
    return false;
  }
}

/**
 * Retrieves and decrypts all chapters of an ebook from local browser storage when offline.
 */
export function getOfflineEbookChapters(ebookId: string): EbookChapter[] | null {
  if (typeof window === "undefined") return null;
  try {
    if (!isEbookSavedOffline(ebookId)) return null;

    const key = getCipherKey(ebookId);
    const prefix = `${OFFLINE_CHAPTER_PREFIX}${ebookId}_`;
    const chapters: EbookChapter[] = [];

    for (let i = 0; i < localStorage.length; i++) {
      const storageKey = localStorage.key(i);
      if (storageKey && storageKey.startsWith(prefix)) {
        const rawEncrypted = localStorage.getItem(storageKey);
        if (rawEncrypted) {
          const decryptedJson = deobfuscateText(rawEncrypted, key);
          if (decryptedJson) {
            const ch = JSON.parse(decryptedJson);
            chapters.push(ch);
          }
        }
      }
    }

    if (chapters.length === 0) return null;
    return chapters.sort((a, b) => a.order - b.order);
  } catch (err) {
    console.error("Failed to read offline ebook:", err);
    return null;
  }
}

/**
 * Removes an ebook from offline encrypted cache.
 */
export function removeOfflineEbook(ebookIdOrUserId: string, maybeEbookId?: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    const ebookId = maybeEbookId || ebookIdOrUserId;
    const prefix = `${OFFLINE_CHAPTER_PREFIX}${ebookId}_`;
    const keysToRemove: string[] = [];

    for (let i = 0; i < localStorage.length; i++) {
      const storageKey = localStorage.key(i);
      if (storageKey && storageKey.startsWith(prefix)) {
        keysToRemove.push(storageKey);
      }
    }

    keysToRemove.forEach((k) => localStorage.removeItem(k));

    const manifest = getOfflineManifest().filter((m) => m.ebookId !== ebookId);
    localStorage.setItem(OFFLINE_EBOOKS_INDEX_KEY, JSON.stringify(manifest));
    return true;
  } catch {
    return false;
  }
}
