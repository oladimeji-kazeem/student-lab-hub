import React, { useState, useEffect } from "react";
import { Link } from "@tanstack/react-router";
import {
  BookOpen,
  Lock,
  DownloadCloud,
  CheckCircle2,
  Smartphone,
  Laptop,
  ShieldCheck,
  Search,
  Filter,
  Sparkles,
  ExternalLink,
  BookMarked,
  Info,
} from "lucide-react";
import { AppShell, Button, Card, Badge } from "@/components/ui-kit";
import { useCurrentUser } from "@/lib/store";
import {
  getAllEbooks,
  syncEbooksWithSupabase,
  syncEbookPurchasesWithSupabase,
  hasPurchasedEbook,
  type Ebook,
} from "@/lib/ebook-data";
import { isEbookSavedOffline } from "@/lib/offline-storage";
import {
  getRegisteredDevices,
  syncUserDevicesWithSupabase,
  MAX_ALLOWED_DEVICES,
} from "@/lib/device-manager";

export function EbooksModule() {
  const user = useCurrentUser();
  const [ebooks, setEbooks] = useState<Ebook[]>(() => getAllEbooks());
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCourse, setSelectedCourse] = useState<string>("All");
  const [viewFilter, setViewFilter] = useState<"all" | "purchased" | "offline">("all");
  const [userDevices, setUserDevices] = useState<any[]>([]);
  const [, setSyncTick] = useState(0);

  const currentUserId = user?.id || "";

  useEffect(() => {
    let active = true;
    if (typeof window !== "undefined") {
      try {
        if (currentUserId) {
          setUserDevices(getRegisteredDevices(currentUserId));
        }
      } catch {
        // ignore
      }

      // Synchronize ebooks, purchases, and registered devices with Supabase
      Promise.all([
        syncEbooksWithSupabase(),
        currentUserId ? syncEbookPurchasesWithSupabase(currentUserId) : Promise.resolve([]),
        currentUserId ? syncUserDevicesWithSupabase(currentUserId) : Promise.resolve([]),
      ])
        .then(([syncedBooks, , syncedDevices]) => {
          if (!active) return;
          setEbooks(syncedBooks);
          setUserDevices(syncedDevices);
          setSyncTick((n) => n + 1);
        })
        .catch(() => {
          // Graceful offline fallback
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    } else {
      setLoading(false);
    }
    return () => {
      active = false;
    };
  }, [currentUserId]);

  // Dynamically derive available course filters from published ebooks in Supabase
  const availableCourses = React.useMemo(() => {
    return Array.from(
      new Set(ebooks.map((b) => b.courseCode?.trim()).filter(Boolean) as string[]),
    ).sort();
  }, [ebooks]);

  const filteredBooks = ebooks.filter((book) => {
    try {
      const isPurchased = hasPurchasedEbook(currentUserId, book.id, user);
      const isOffline = isEbookSavedOffline(book.id, currentUserId);

      if (viewFilter === "purchased" && !isPurchased) return false;
      if (viewFilter === "offline" && !isOffline) return false;

      if (selectedCourse !== "All" && !book.courseCode.toLowerCase().includes(selectedCourse.toLowerCase())) {
        return false;
      }

      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        const match =
          book.title.toLowerCase().includes(q) ||
          book.author.toLowerCase().includes(q) ||
          book.description.toLowerCase().includes(q) ||
          book.courseCode.toLowerCase().includes(q);
        if (!match) return false;
      }

      return true;
    } catch {
      return true;
    }
  });

  const allPurchasedCount = ebooks.filter((b) => {
    try {
      return hasPurchasedEbook(currentUserId, b.id, user);
    } catch {
      return false;
    }
  }).length;

  return (
    <AppShell title="Interactive HTML Ebooks & DRM Publications">
      {/* Header Banner */}
      <div className="mb-6 rounded-2xl border border-primary/25 bg-gradient-to-r from-primary/10 via-background to-teal/10 p-5 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-2xl">🔒</span>
              <h1 className="text-lg font-bold text-foreground">
                GardiaLab HTML Ebook Store & Reader
              </h1>
              <span className="rounded-full bg-primary/20 px-2.5 py-0.5 font-mono text-[11px] font-bold text-primary">
                DRM Protected
              </span>
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                Online & Offline Sync
              </span>
            </div>
            <p className="text-xs text-muted-foreground max-w-3xl leading-relaxed">
              Published directly in dynamic, high-performance HTML format with syntax-highlighted code blocks, data tables, and interactive figures.
              Equipped with forensic watermarking, copy prevention, and a strict {MAX_ALLOWED_DEVICES}-device registration license.
            </p>
          </div>

          {/* Quick License Status Pill */}
          <div className="shrink-0 rounded-xl border border-border bg-card p-3 text-xs shadow-sm space-y-1">
            <div className="font-semibold text-foreground flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
              <span>License Status</span>
            </div>
            <div className="text-[11px] text-muted-foreground">
              Devices: <strong className="text-foreground">{userDevices.length} / {MAX_ALLOWED_DEVICES}</strong> active
            </div>
            <div className="text-[11px] text-muted-foreground">
              My Ebooks: <strong className="text-primary">{allPurchasedCount}</strong> unlocked
            </div>
          </div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        {/* View Mode Filters */}
        <div className="flex rounded-xl border border-border bg-card p-1 text-xs font-semibold shadow-sm">
          <button
            type="button"
            onClick={() => setViewFilter("all")}
            className={`rounded-lg px-3 py-1.5 transition ${
              viewFilter === "all"
                ? "bg-primary text-primary-foreground font-bold"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            All Publications ({ebooks.length})
          </button>
          <button
            type="button"
            onClick={() => setViewFilter("purchased")}
            className={`rounded-lg px-3 py-1.5 transition ${
              viewFilter === "purchased"
                ? "bg-primary text-primary-foreground font-bold"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            My Unlocked Ebooks ({allPurchasedCount})
          </button>
          <button
            type="button"
            onClick={() => setViewFilter("offline")}
            className={`rounded-lg px-3 py-1.5 transition ${
              viewFilter === "offline"
                ? "bg-primary text-primary-foreground font-bold"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Offline Cached
          </button>
        </div>

        {/* Search & Course filter */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="h-3.5 w-3.5 absolute left-2.5 top-2.5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search by title, author, course..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8 pr-3 py-1 text-xs rounded-lg border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary w-48 sm:w-64"
            />
          </div>

          <select
            value={selectedCourse}
            onChange={(e) => setSelectedCourse(e.target.value)}
            className="rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground focus:outline-none"
          >
            <option value="All">All Courses</option>
            {availableCourses.map((course) => (
              <option key={course} value={course}>
                {course}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Publications Grid */}
      {loading && ebooks.length === 0 ? (
        <Card className="p-8 text-center my-4">
          <div className="text-xs text-muted-foreground">Loading publications from database...</div>
        </Card>
      ) : filteredBooks.length === 0 ? (
        <Card className="p-8 text-center border-dashed border-2 my-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-2xl mb-3">
            📖
          </div>
          <h3 className="text-base font-bold text-foreground">No Ebooks Found</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            No publications match your active filter criteria. Try clearing search filters or switching tabs.
          </p>
          <Button
            variant="outline"
            className="mt-4 text-xs"
            onClick={() => {
              setSearchTerm("");
              setSelectedCourse("All");
              setViewFilter("all");
            }}
          >
            Reset Filters
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBooks.map((book) => {
            const isPurchased = hasPurchasedEbook(currentUserId, book.id, user);
            const isOffline = isEbookSavedOffline(book.id, currentUserId);

            return (
              <Card
                key={book.id}
                className="flex flex-col justify-between overflow-hidden border border-border hover:border-primary/50 transition-all shadow-sm group bg-card"
              >
                <div>
                  {/* Book Spine / Cover Header */}
                  <div className={`h-36 bg-gradient-to-br ${book.coverGradient} p-4 relative flex flex-col justify-between text-white shadow-inner`}>
                    <div className="flex items-center justify-between">
                      <span className="rounded-md bg-white/20 backdrop-blur px-2 py-0.5 text-[10px] font-bold">
                        {book.courseCode}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {isOffline && (
                          <span className="rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-bold text-white shadow-sm flex items-center gap-1">
                            <CheckCircle2 className="h-2.5 w-2.5" /> Offline Ready
                          </span>
                        )}
                        <span className="rounded-md bg-black/50 backdrop-blur px-2 py-0.5 text-[11px] font-mono font-bold">
                          ₦{book.price.toLocaleString()}
                        </span>
                      </div>
                    </div>

                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-slate-200 font-semibold flex items-center gap-1">
                        <span>{book.coverIcon}</span> HTML Publication
                      </span>
                      <h3 className="font-bold text-sm leading-snug line-clamp-2 mt-0.5 text-white">
                        {book.title}
                      </h3>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-4 space-y-3">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>Author: <strong className="text-foreground">{book.author}</strong></span>
                      <span>{book.chapters.length} Chapters</span>
                    </div>

                    <p className="text-xs text-muted-foreground line-clamp-3 leading-relaxed">
                      {book.description}
                    </p>

                    {/* Security Badge list */}
                    <div className="pt-2 border-t border-border flex flex-wrap items-center justify-between text-[11px] text-muted-foreground gap-1">
                      <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                        <Lock className="h-3 w-3" /> Anti-Copy Protected
                      </span>
                      <span>Max 2 Devices</span>
                    </div>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="p-4 pt-0 border-t border-border/50 mt-3 flex items-center gap-2">
                  <Link
                    to="/reader/$ebookId"
                    params={{ ebookId: book.id }}
                    className="flex-1"
                  >
                    <Button
                      variant={isPurchased ? "default" : "outline"}
                      className="w-full text-xs font-semibold gap-1.5"
                    >
                      {isPurchased ? (
                        <>
                          <BookOpen className="h-3.5 w-3.5" />
                          <span>Read Ebook</span>
                        </>
                      ) : (
                        <>
                          <span>👁️ Chapter 1 Free Preview</span>
                        </>
                      )}
                    </Button>
                  </Link>

                  {!isPurchased && (
                    <Link
                      to="/reader/$ebookId"
                      params={{ ebookId: book.id }}
                    >
                      <Button
                        variant="lime"
                        className="text-xs font-bold whitespace-nowrap shadow-sm"
                      >
                        Buy ₦{book.price.toLocaleString()}
                      </Button>
                    </Link>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Device Limit Policy Notice */}
      <div className="mt-8 rounded-xl border border-border bg-muted/40 p-4 text-xs text-muted-foreground flex items-start gap-3">
        <Info className="h-4 w-4 text-primary shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="font-semibold text-foreground">GardiaLab DRM & Device Restriction Terms</div>
          <p className="leading-relaxed">
            All purchased publications are electronically watermarked with your identity, matriculation number, and email. Ebook access is locked to a maximum of two (2) verified hardware devices at any time. Offline chapters are locally encrypted to prevent sharing or redistribution.
          </p>
        </div>
      </div>
    </AppShell>
  );
}
