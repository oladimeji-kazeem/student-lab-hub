import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  DownloadCloud,
  CheckCircle2,
  Lock,
  Smartphone,
  Laptop,
  AlertTriangle,
  RefreshCw,
  Sun,
  Moon,
  Book,
  Eye,
  ShieldAlert,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useCurrentUser } from "@/lib/store";
import {
  getEbookById,
  syncEbooksWithSupabase,
  syncEbookPurchasesWithSupabase,
  hasPurchasedEbook,
  recordEbookPurchase,
  type Ebook,
  type EbookChapter,
  type UserDevice,
} from "@/lib/ebook-data";
import {
  verifyDeviceAccessAsync,
  deregisterDeviceAsync,
  MAX_ALLOWED_DEVICES,
} from "@/lib/device-manager";
import {
  saveEbookForOffline,
  getOfflineEbookChapters,
  isEbookSavedOffline,
  removeOfflineEbook,
} from "@/lib/offline-storage";

interface SecureEbookReaderProps {
  ebookId: string;
}

export function SecureEbookReader({ ebookId }: SecureEbookReaderProps) {
  const navigate = useNavigate();
  const storeUser = useCurrentUser();

  // Reader settings & state
  const [ebook, setEbook] = useState<Ebook | null>(() => getEbookById(ebookId) || null);
  const [loadingEbook, setLoadingEbook] = useState<boolean>(() => !getEbookById(ebookId));
  const [currentChapterIndex, setCurrentChapterIndex] = useState(0);
  const [fontSize, setFontSize] = useState<"sm" | "base" | "lg" | "xl">("base");
  const [theme, setTheme] = useState<"light" | "sepia" | "dark">("light");
  const [isOfflineSaved, setIsOfflineSaved] = useState(false);
  const [offlineSaving, setOfflineSaving] = useState(false);
  const [activeDevices, setActiveDevices] = useState<UserDevice[]>([]);
  const [deviceBlocked, setDeviceBlocked] = useState(false);
  const [deviceChecking, setDeviceChecking] = useState(true);
  const [purchased, setPurchased] = useState(false);
  const [copyWarning, setCopyWarning] = useState<string | null>(null);
  const [watermarkTime, setWatermarkTime] = useState("");

  // Current logged in user details from app store (with guest fallback)
  const currentUser = React.useMemo(() => {
    if (storeUser) {
      return {
        ...storeUser,
        matricNumber: storeUser.matricNumber || "NO-MATRIC",
      };
    }
    return {
      id: "",
      name: "Guest Reader",
      email: "Not signed in",
      matricNumber: "Unregistered",
      role: "user" as const,
      approvedCourses: [] as string[],
    };
  }, [storeUser]);

  // 1. Initial Load & Live Supabase Sync: Ebook Metadata, Offline Chapters & Purchase status
  useEffect(() => {
    let active = true;
    const applyBook = (book: Ebook | undefined) => {
      if (!active || !book) return;
      const offlineChapters = getOfflineEbookChapters(book.id);
      const resolvedBook =
        offlineChapters && offlineChapters.length > 0 && (!book.chapters || book.chapters.length === 0)
          ? { ...book, chapters: offlineChapters }
          : book;
      setEbook(resolvedBook);
      setPurchased(hasPurchasedEbook(currentUser.id, resolvedBook.id, currentUser));
      setIsOfflineSaved(isEbookSavedOffline(resolvedBook.id, currentUser.id));
    };

    applyBook(getEbookById(ebookId));

    Promise.all([
      syncEbooksWithSupabase(),
      currentUser.id ? syncEbookPurchasesWithSupabase(currentUser.id) : Promise.resolve([]),
    ])
      .then(([syncedBooks]) => {
        if (!active) return;
        const found = syncedBooks.find((b) => b.id === ebookId) || getEbookById(ebookId);
        applyBook(found);
      })
      .catch(() => {
        // Offline graceful fallback already applied
      })
      .finally(() => {
        if (active) setLoadingEbook(false);
      });

    return () => {
      active = false;
    };
  }, [ebookId, currentUser]);

  // 2. Authoritative Hardware / 2-Device Limit Verification (Supabase + Offline Fallback)
  const runDeviceCheck = async () => {
    if (!currentUser.id) {
      setDeviceBlocked(false);
      setDeviceChecking(false);
      return;
    }
    setDeviceChecking(true);
    try {
      const result = await verifyDeviceAccessAsync(currentUser.id);
      setActiveDevices(result.activeDevices);
      setDeviceBlocked(!result.allowed);
    } finally {
      setDeviceChecking(false);
    }
  };

  useEffect(() => {
    setWatermarkTime(new Date().toLocaleString());
    void runDeviceCheck();
    // Refresh watermark timestamp periodically
    const timer = setInterval(() => {
      setWatermarkTime(new Date().toLocaleString());
    }, 60000);
    return () => clearInterval(timer);
  }, [currentUser.id]);

  // 3. DRM: Strict Anti-Copy & Anti-Leak event interceptors
  useEffect(() => {
    const triggerWarning = (msg: string) => {
      setCopyWarning(msg);
      setTimeout(() => setCopyWarning(null), 3500);
    };

    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      triggerWarning("Right-click context menu is disabled to protect intellectual property.");
      return false;
    };

    const handleCopy = (e: ClipboardEvent) => {
      e.preventDefault();
      triggerWarning("Copying text is strictly prohibited under DRM terms.");
      return false;
    };

    const handleDragStart = (e: DragEvent) => {
      // Prevent dragging images or tables off the page
      e.preventDefault();
      triggerWarning("Saving or dragging diagrams, figures, and images is prohibited.");
      return false;
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent Print (Ctrl+P / Cmd+P)
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "p") {
        e.preventDefault();
        triggerWarning("Printing is disabled on protected electronic textbooks.");
        return false;
      }
      // Prevent Copy (Ctrl+C / Cmd+C)
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "c") {
        e.preventDefault();
        triggerWarning("Copying content is disabled.");
        return false;
      }
      // Prevent Save Page (Ctrl+S / Cmd+S)
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        triggerWarning("Saving offline files directly is disabled.");
        return false;
      }
      // Prevent View Source (Ctrl+U / Cmd+U)
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "u") {
        e.preventDefault();
        triggerWarning("Viewing source code is disabled.");
        return false;
      }
      // Block F12 DevTools shortcut
      if (e.key === "F12") {
        e.preventDefault();
        triggerWarning("Developer Tools shortcuts are disabled.");
        return false;
      }
    };

    window.addEventListener("contextmenu", handleContextMenu);
    window.addEventListener("copy", handleCopy);
    window.addEventListener("dragstart", handleDragStart);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("contextmenu", handleContextMenu);
      window.removeEventListener("copy", handleCopy);
      window.removeEventListener("dragstart", handleDragStart);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // Handle device deregistration if blocked (syncs deletion to Supabase)
  const handleDeregister = async (deviceId: string) => {
    await deregisterDeviceAsync(currentUser.id, deviceId);
    await runDeviceCheck();
  };

  // Handle toggle offline download
  const handleToggleOffline = () => {
    if (!ebook) return;
    if (isOfflineSaved) {
      removeOfflineEbook(currentUser.id, ebook.id);
      setIsOfflineSaved(false);
    } else {
      setOfflineSaving(true);
      setTimeout(() => {
        saveEbookForOffline(currentUser.id, ebook, ebook.chapters);
        setIsOfflineSaved(true);
        setOfflineSaving(false);
      }, 500);
    }
  };

  // Mock instant purchase for demonstration
  const handlePurchaseNow = () => {
    if (!ebook) return;
    recordEbookPurchase(currentUser.id, ebook.id, ebook.price);
    setPurchased(true);
  };

  if (loadingEbook && !ebook) {
    return (
      <div className="container max-w-4xl py-16 text-center">
        <p className="text-sm text-muted-foreground">Loading publication from database...</p>
      </div>
    );
  }

  if (!ebook) {
    return (
      <div className="container max-w-4xl py-12 text-center">
        <h2 className="text-xl font-bold">Ebook Not Found</h2>
        <p className="text-muted-foreground mt-2">The requested publication does not exist or has been removed.</p>
        <Button className="mt-4" onClick={() => navigate({ to: "/ebooks" })}>
          Return to Ebooks
        </Button>
      </div>
    );
  }

  // Device limit reached modal
  if (deviceBlocked) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
        <Card className="max-w-md w-full border-red-500/40 bg-slate-900 text-slate-100 shadow-2xl">
          <CardHeader className="text-center">
            <div className="mx-auto w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center mb-2">
              <AlertTriangle className="h-6 w-6 text-red-500" />
            </div>
            <CardTitle className="text-xl font-bold">Device Limit Exceeded</CardTitle>
            <CardDescription className="text-slate-400">
              Your license for <strong>{ebook.title}</strong> is restricted to a maximum of{" "}
              <Badge variant="destructive">{MAX_ALLOWED_DEVICES} registered devices</Badge>.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-sm text-slate-300">
              You are attempting to access this textbook from an unregistered 3rd device. To authorize this device, please deregister one of your existing authorized devices below:
            </div>

            <div className="space-y-2">
              {activeDevices.map((dev) => (
                <div
                  key={dev.deviceId}
                  className="flex items-center justify-between p-3 rounded-lg bg-slate-800/80 border border-slate-700"
                >
                  <div className="flex items-center gap-2">
                    {dev.deviceType === "mobile" ? (
                      <Smartphone className="h-4 w-4 text-primary" />
                    ) : (
                      <Laptop className="h-4 w-4 text-primary" />
                    )}
                    <div>
                      <div className="text-sm font-semibold">{dev.deviceName}</div>
                      <div className="text-xs text-slate-400">
                        Last used: {new Date(dev.lastActiveAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-red-500/50 hover:bg-red-500/20 text-red-400"
                    onClick={() => handleDeregister(dev.deviceId)}
                  >
                    Deregister
                  </Button>
                </div>
              ))}
            </div>

            <div className="flex gap-2 pt-2">
              <Button
                variant="default"
                className="w-full"
                onClick={runDeviceCheck}
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Retry Access
              </Button>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => navigate({ to: "/ebooks" })}
              >
                Back to Ebooks
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Current Chapter (Chapter 1 is free preview; subsequent chapters require purchase)
  const currentChapter: EbookChapter = ebook.chapters[currentChapterIndex] || ebook.chapters[0];
  const isLocked = !purchased && !currentChapter.isFreePreview;

  // Reader styling based on theme
  const themeClasses = {
    light: "bg-white text-slate-900 border-slate-200",
    sepia: "bg-[#fbf0d9] text-[#5f4b32] border-[#e8d5b5]",
    dark: "bg-slate-950 text-slate-100 border-slate-800",
  }[theme];

  const fontSizeClasses = {
    sm: "prose-sm",
    base: "prose-base",
    lg: "prose-lg",
    xl: "prose-xl",
  }[fontSize];

  return (
    <div className={`min-h-screen select-none ${themeClasses} transition-colors duration-200 relative`}>
      {/* 4. Top Navigation Bar */}
      <header className="sticky top-0 z-40 backdrop-blur-md border-b px-4 py-2.5 flex items-center justify-between bg-inherit/90">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate({ to: "/ebooks" })}
            className="gap-1.5"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Ebooks</span>
          </Button>
          <div className="h-4 w-px bg-border" />
          <div>
            <h1 className="text-sm font-semibold truncate max-w-[200px] sm:max-w-md">
              {ebook.title}
            </h1>
            <p className="text-xs text-muted-foreground truncate hidden sm:block">
              {ebook.courseCode ? `${ebook.courseCode} • ` : ""}{ebook.author}
            </p>
          </div>
        </div>

        {/* Reader controls */}
        <div className="flex items-center gap-2">
          {/* Offline Sync Status Button */}
          {purchased && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleToggleOffline}
              disabled={offlineSaving}
              className="gap-1 text-xs"
              title={isOfflineSaved ? "Available offline. Click to clear offline cache." : "Save offline"}
            >
              {isOfflineSaved ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5 text-green-500" />
                  <span className="hidden md:inline">Saved Offline</span>
                </>
              ) : (
                <>
                  <DownloadCloud className="h-3.5 w-3.5" />
                  <span className="hidden md:inline">Save Offline</span>
                </>
              )}
            </Button>
          )}

          {/* Font Size Adjuster */}
          <div className="hidden sm:flex items-center border rounded-md px-1 bg-background/50">
            <button
              onClick={() => setFontSize("sm")}
              className={`px-1.5 py-0.5 text-xs font-semibold ${fontSize === "sm" ? "text-primary" : "text-muted-foreground"}`}
            >
              A-
            </button>
            <button
              onClick={() => setFontSize("base")}
              className={`px-1.5 py-0.5 text-xs font-semibold ${fontSize === "base" ? "text-primary" : "text-muted-foreground"}`}
            >
              A
            </button>
            <button
              onClick={() => setFontSize("lg")}
              className={`px-1.5 py-0.5 text-xs font-semibold ${fontSize === "lg" ? "text-primary" : "text-muted-foreground"}`}
            >
              A+
            </button>
            <button
              onClick={() => setFontSize("xl")}
              className={`px-1.5 py-0.5 text-xs font-semibold ${fontSize === "xl" ? "text-primary" : "text-muted-foreground"}`}
            >
              A++
            </button>
          </div>

          {/* Theme Switcher */}
          <div className="flex items-center border rounded-md p-0.5 bg-background/50">
            <button
              onClick={() => setTheme("light")}
              className={`p-1 rounded ${theme === "light" ? "bg-slate-200 text-black" : "text-muted-foreground"}`}
              title="Light theme"
            >
              <Sun className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setTheme("sepia")}
              className={`p-1 rounded ${theme === "sepia" ? "bg-[#e8d5b5] text-[#5f4b32]" : "text-muted-foreground"}`}
              title="Sepia theme"
            >
              <Book className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setTheme("dark")}
              className={`p-1 rounded ${theme === "dark" ? "bg-slate-800 text-white" : "text-muted-foreground"}`}
              title="Dark theme"
            >
              <Moon className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* 5. Warning Notification on Copy/Print attempt */}
      {copyWarning && (
        <div className="fixed top-14 left-1/2 -translate-x-1/2 z-50 bg-red-600 text-white text-xs sm:text-sm px-4 py-2 rounded-full shadow-xl flex items-center gap-2 animate-bounce">
          <ShieldAlert className="h-4 w-4" />
          <span>{copyWarning}</span>
        </div>
      )}

      {/* 6. Layout: Sidebar Chapters + Main Content */}
      <div className="max-w-7xl mx-auto flex">
        {/* Table of Contents Drawer/Sidebar */}
        <aside className="w-64 border-r hidden lg:block p-4 sticky top-14 h-[calc(100vh-3.5rem)] overflow-y-auto">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3 flex items-center justify-between">
            <span>Table of Contents</span>
            <Badge variant="outline" className="text-[10px]">
              {ebook.chapters.length} Chapters
            </Badge>
          </div>
          <nav className="space-y-1">
            {ebook.chapters.map((chap, idx) => {
              const active = idx === currentChapterIndex;
              const locked = !purchased && !chap.isFreePreview;
              return (
                <button
                  key={chap.id}
                  onClick={() => setCurrentChapterIndex(idx)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors flex items-center justify-between ${
                    active
                      ? "bg-primary text-primary-foreground font-medium"
                      : "hover:bg-accent text-foreground"
                  }`}
                >
                  <span className="truncate pr-2">
                    {idx + 1}. {chap.title}
                  </span>
                  {locked ? (
                    <Lock className="h-3 w-3 shrink-0 opacity-60" />
                  ) : chap.isFreePreview && !purchased ? (
                    <span className="text-[10px] uppercase font-bold text-emerald-500">
                      Free
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>

          {/* Reader DRM Device info footer */}
          <div className="mt-8 pt-4 border-t text-[11px] text-muted-foreground space-y-1">
            <div className="font-semibold text-foreground flex items-center gap-1">
              <Lock className="h-3 w-3 text-emerald-500" /> DRM Protected License
            </div>
            <div>Authorized to: {currentUser.name}</div>
            <div>Matric: {currentUser.matricNumber}</div>
            <div>Device cap: {MAX_ALLOWED_DEVICES} max devices</div>
          </div>
        </aside>

        {/* 7. Main Reading Area with Dynamic Forensic Watermark */}
        <main className="flex-1 relative min-h-[calc(100vh-3.5rem)] p-4 sm:p-8 lg:p-12 overflow-hidden">
          {/* Dynamic Forensic Watermark Overlay (Repeated diagonal matrix) */}
          <div
            className="pointer-events-none absolute inset-0 z-20 flex flex-wrap gap-16 justify-center items-center opacity-[0.055] select-none overflow-hidden"
            style={{ transform: "rotate(-25deg) scale(1.15)" }}
          >
            {Array.from({ length: 48 }).map((_, i) => (
              <div key={i} className="text-center font-mono text-xs font-bold leading-tight">
                <div>GARDIALAB DRM PROTECTED</div>
                <div>{currentUser.name} • {currentUser.matricNumber}</div>
                <div>{currentUser.email}</div>
                <div>{watermarkTime}</div>
              </div>
            ))}
          </div>

          {/* Chapter Content Container */}
          <div className="max-w-3xl mx-auto relative z-10">
            {/* Purchase Banner if viewing free preview */}
            {!purchased && (
              <div className="mb-6 p-4 rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-900 dark:text-amber-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <div className="font-semibold text-sm">
                    Preview Mode ({ebook.chapters.filter((c) => c.isFreePreview).length} Free Preview Chapter{ebook.chapters.filter((c) => c.isFreePreview).length === 1 ? "" : "s"})
                  </div>
                  <div className="text-xs opacity-90">
                    Purchase the full textbook for ₦{ebook.price.toLocaleString()} to unlock all {ebook.chapters.length} chapters, offline access, and complete assessments.
                  </div>
                </div>
                <Button size="sm" onClick={handlePurchaseNow} className="whitespace-nowrap">
                  Purchase Full Book
                </Button>
              </div>
            )}

            {isLocked ? (
              /* Locked Chapter Wall */
              <Card className="my-12 border-dashed border-2 text-center p-8 bg-background/50">
                <CardHeader>
                  <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-2">
                    <Lock className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle className="text-xl">Chapter Locked</CardTitle>
                  <CardDescription>
                    <strong>{currentChapter.title}</strong> is part of the full curriculum. Unlock full access to study all chapters, offline caching, and interactive exercises.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-2xl font-bold">₦{ebook.price.toLocaleString()}</div>
                  <Button size="lg" onClick={handlePurchaseNow} className="gap-2">
                    <BookOpen className="h-4 w-4" />
                    Unlock Full Ebook (₦{ebook.price.toLocaleString()})
                  </Button>
                </CardContent>
              </Card>
            ) : (
              /* Unlocked Chapter HTML Rendering */
              <article>
                <header className="mb-8 border-b pb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="outline">
                      Chapter {currentChapterIndex + 1} of {ebook.chapters.length}
                    </Badge>
                    {currentChapter.isFreePreview && (
                      <Badge variant="secondary" className="text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40">
                        Free Preview
                      </Badge>
                    )}
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                    {currentChapter.title}
                  </h1>
                </header>

                {/* Scoped CSS for DRM Content, Tables, Code Blocks, and Protected Figures */}
                <style dangerouslySetInnerHTML={{ __html: `
                  .ebook-content-body table {
                    width: 100%;
                    border-collapse: collapse;
                    margin: 1.5rem 0;
                    font-size: 0.875rem;
                    border: 1px solid var(--border, #e2e8f0);
                    border-radius: 0.5rem;
                    overflow: hidden;
                  }
                  .ebook-content-body th {
                    background-color: rgba(148, 163, 184, 0.12);
                    padding: 0.75rem 1rem;
                    text-align: left;
                    font-weight: 600;
                    border-bottom: 1px solid var(--border, #e2e8f0);
                  }
                  .ebook-content-body td {
                    padding: 0.75rem 1rem;
                    border-bottom: 1px solid var(--border, #e2e8f0);
                  }
                  .ebook-content-body tr:last-child td {
                    border-bottom: none;
                  }
                  .ebook-content-body tr:hover {
                    background-color: rgba(148, 163, 184, 0.05);
                  }
                  .ebook-content-body pre {
                    position: relative;
                    background-color: #0f172a !important;
                    color: #f8fafc !important;
                    padding: 1.25rem;
                    border-radius: 0.75rem;
                    overflow-x: auto;
                    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
                    font-size: 0.85rem;
                    line-height: 1.6;
                    margin: 1.5rem 0;
                    border: 1px solid #1e293b;
                  }
                  .ebook-content-body code {
                    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
                    padding: 0.2rem 0.4rem;
                    border-radius: 0.25rem;
                    background-color: rgba(148, 163, 184, 0.15);
                    font-size: 0.875em;
                  }
                  .ebook-content-body pre code {
                    background-color: transparent !important;
                    padding: 0;
                    border-radius: 0;
                    color: inherit;
                  }
                  .ebook-content-body img,
                  .ebook-content-body figure {
                    max-width: 100%;
                    height: auto;
                    border-radius: 0.75rem;
                    margin: 1.75rem auto;
                    display: block;
                    pointer-events: none;
                    -webkit-user-drag: none;
                    user-select: none;
                    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
                    border: 1px solid var(--border, #e2e8f0);
                  }
                  .ebook-content-body figure figcaption {
                    text-align: center;
                    font-size: 0.75rem;
                    color: #64748b;
                    margin-top: 0.5rem;
                    font-style: italic;
                  }
                `}} />

                {/* Rendered HTML content with scoped DRM styling */}
                <div
                  className={`ebook-content-body prose ${fontSizeClasses} max-w-none dark:prose-invert leading-relaxed`}
                  dangerouslySetInnerHTML={{ __html: currentChapter.htmlContent }}
                />

                {/* Chapter Pagination Footer */}
                <div className="mt-12 pt-6 border-t flex items-center justify-between">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={currentChapterIndex === 0}
                    onClick={() => {
                      setCurrentChapterIndex((prev) => Math.max(0, prev - 1));
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="gap-1"
                  >
                    <ChevronLeft className="h-4 w-4" /> Previous
                  </Button>

                  <span className="text-xs text-muted-foreground">
                    Chapter {currentChapterIndex + 1} / {ebook.chapters.length}
                  </span>

                  <Button
                    variant="outline"
                    size="sm"
                    disabled={currentChapterIndex >= ebook.chapters.length - 1}
                    onClick={() => {
                      setCurrentChapterIndex((prev) =>
                        Math.min(ebook.chapters.length - 1, prev + 1)
                      );
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="gap-1"
                  >
                    Next <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </article>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
