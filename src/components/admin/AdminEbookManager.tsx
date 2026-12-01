import React, { useState, useEffect } from "react";
import { toast } from "sonner";
import { Card, Badge, Button, Input, Field } from "@/components/ui-kit";
import {
  getAllEbooks,
  syncEbooksWithSupabase,
  publishEbook,
  deleteEbook,
  getStoredEbookPurchases,
  syncEbookPurchasesWithSupabase,
  saveEbookPurchase,
  revokeEbookPurchase,
  type Ebook,
  type EbookChapter,
  type EbookPurchase,
  type UserDevice,
} from "@/lib/ebook-data";
import {
  getUserDevices,
  syncUserDevicesWithSupabase,
  deregisterDeviceAsync,
  MAX_ALLOWED_DEVICES,
} from "@/lib/device-manager";
import { useStore, formatNaira } from "@/lib/store";
import {
  BookOpen,
  Plus,
  Trash2,
  Edit,
  ShieldCheck,
  Smartphone,
  Laptop,
  Search,
  RotateCcw,
  Eye,
} from "lucide-react";

const COVER_THEMES = [
  { label: "Emerald / Teal", value: "from-emerald-700 to-teal-900" },
  { label: "Amber / Orange", value: "from-amber-700 to-orange-950" },
  { label: "Indigo / Blue", value: "from-indigo-700 to-blue-950" },
  { label: "Slate / Charcoal", value: "from-slate-800 to-slate-950" },
  { label: "Rose / Crimson", value: "from-rose-700 to-red-950" },
  { label: "Violet / Purple", value: "from-violet-700 to-purple-950" },
] as const;

interface ChapterDraft {
  id: string;
  title: string;
  readTimeMinutes: string;
  isFreePreview: boolean;
  htmlContent: string;
}

function createEmptyChapter(index: number): ChapterDraft {
  return {
    id: `ch-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: "",
    readTimeMinutes: "15",
    isFreePreview: index === 0,
    htmlContent: "",
  };
}

export function AdminEbookManager() {
  const users = useStore((s) => s.users);
  const [ebooks, setEbooks] = useState<Ebook[]>(() => getAllEbooks());
  const [purchases, setPurchases] = useState<EbookPurchase[]>(() => getStoredEbookPurchases());
  const [allDevices, setAllDevices] = useState<UserDevice[]>([]);
  const [syncing, setSyncing] = useState(false);

  const [activeSubTab, setActiveSubTab] = useState<"catalog" | "purchases" | "devices" | "publish">("catalog");
  const [searchTerm, setSearchTerm] = useState("");
  const [editingEbookId, setEditingEbookId] = useState<string | null>(null);

  // Publishing / Editing Ebook Form State (100% dynamic)
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [authorTitle, setAuthorTitle] = useState("");
  const [courseCode, setCourseCode] = useState("");
  const [category, setCategory] = useState<Ebook["category"]>("Textbooks");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [coverGradient, setCoverGradient] = useState<string>(COVER_THEMES[0].value);
  const [coverIcon, setCoverIcon] = useState("📖");
  const [chapters, setChapters] = useState<ChapterDraft[]>([createEmptyChapter(0)]);

  // Manual Access Grant State
  const [grantUserId, setGrantUserId] = useState("");
  const [grantEbookId, setGrantEbookId] = useState("");

  useEffect(() => {
    if (!grantUserId && users.length > 0) setGrantUserId(users[0].id);
  }, [users, grantUserId]);

  useEffect(() => {
    if (!grantEbookId && ebooks.length > 0) setGrantEbookId(ebooks[0].id);
  }, [ebooks, grantEbookId]);

  // Sync live ebooks, purchases, and registered devices from Supabase
  const refreshAllFromSupabase = async () => {
    setSyncing(true);
    try {
      const [remoteBooks, remotePurchases, remoteDevices] = await Promise.all([
        syncEbooksWithSupabase(),
        syncEbookPurchasesWithSupabase(),
        syncUserDevicesWithSupabase(),
      ]);
      setEbooks(remoteBooks);
      setPurchases(remotePurchases);
      setAllDevices(remoteDevices);
    } finally {
      setSyncing(false);
    }
  };

  useEffect(() => {
    void refreshAllFromSupabase();
  }, []);

  const resetForm = () => {
    setEditingEbookId(null);
    setTitle("");
    setAuthor("");
    setAuthorTitle("");
    setCourseCode("");
    setCategory("Textbooks");
    setPrice("");
    setDescription("");
    setCoverGradient(COVER_THEMES[0].value);
    setCoverIcon("📖");
    setChapters([createEmptyChapter(0)]);
  };

  const handleStartEdit = (book: Ebook) => {
    setEditingEbookId(book.id);
    setTitle(book.title);
    setAuthor(book.author);
    setAuthorTitle(book.authorTitle || "");
    setCourseCode(book.courseCode);
    setCategory(book.category);
    setPrice(String(book.price));
    setDescription(book.description || "");
    setCoverGradient(book.coverGradient || COVER_THEMES[0].value);
    setCoverIcon(book.coverIcon || "📖");
    setChapters(
      book.chapters && book.chapters.length > 0
        ? book.chapters.map((ch) => ({
            id: ch.id,
            title: ch.title,
            readTimeMinutes: String(ch.readTimeMinutes || 15),
            isFreePreview: Boolean(ch.isFreePreview),
            htmlContent: ch.htmlContent,
          }))
        : [createEmptyChapter(0)],
    );
    setActiveSubTab("publish");
  };

  const handleDeleteEbook = async (book: Ebook) => {
    if (!window.confirm(`Permanently delete "${book.title}" and all its chapters from Supabase?`)) {
      return;
    }
    const ok = await deleteEbook(book.id);
    setEbooks((prev) => prev.filter((b) => b.id !== book.id));
    setPurchases((prev) => prev.filter((p) => p.ebookId !== book.id));
    if (ok) {
      toast.success(`Deleted "${book.title}" from Supabase.`);
    } else {
      toast.error(`Removed locally, but failed to delete from Supabase.`);
    }
  };

  const updateChapterDraft = (index: number, patch: Partial<ChapterDraft>) => {
    setChapters((prev) => prev.map((ch, i) => (i === index ? { ...ch, ...patch } : ch)));
  };

  const addChapterDraft = () => {
    setChapters((prev) => [...prev, createEmptyChapter(prev.length)]);
  };

  const removeChapterDraft = (index: number) => {
    setChapters((prev) => (prev.length <= 1 ? prev : prev.filter((_, i) => i !== index)));
  };

  const handlePublishEbook = async (e: React.FormEvent) => {
    e.preventDefault();
    const validChapters = chapters.filter((ch) => ch.title.trim() && ch.htmlContent.trim());
    if (!title.trim() || !author.trim() || !courseCode.trim() || validChapters.length === 0) {
      toast.error("Please fill in Title, Author, Course Code, and at least one complete chapter.");
      return;
    }

    const parsedPrice = Number(price);
    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      toast.error("Please enter a valid price (0 or greater).");
      return;
    }

    const ebookId = editingEbookId || `ebk-${Date.now()}`;
    const builtChapters: EbookChapter[] = validChapters.map((ch, idx) => ({
      id: ch.id || `ch-${idx + 1}-${Date.now()}`,
      title: ch.title.trim(),
      order: idx + 1,
      readTimeMinutes: Math.max(1, parseInt(ch.readTimeMinutes, 10) || 15),
      isFreePreview: Boolean(ch.isFreePreview),
      htmlContent: ch.htmlContent.trim(),
    }));

    const existingBook = editingEbookId ? ebooks.find((b) => b.id === editingEbookId) : undefined;
    const ebookPayload: Ebook = {
      id: ebookId,
      title: title.trim(),
      author: author.trim(),
      authorTitle: authorTitle.trim(),
      courseCode: courseCode.trim(),
      category,
      price: parsedPrice,
      publishedDate: existingBook?.publishedDate || new Date().toISOString().slice(0, 10),
      totalPages: builtChapters.reduce((sum, ch) => sum + Math.max(10, Math.round(ch.htmlContent.length / 400)), 0),
      previewChapterId: builtChapters.find((c) => c.isFreePreview)?.id || builtChapters[0].id,
      chapters: builtChapters,
      coverGradient,
      coverIcon: coverIcon.trim() || "📖",
      description: description.trim(),
    };

    const syncedOk = await publishEbook(ebookPayload);
    setEbooks((prev) => [ebookPayload, ...prev.filter((b) => b.id !== ebookPayload.id)]);

    if (syncedOk) {
      toast.success(
        editingEbookId
          ? `Updated "${ebookPayload.title}" in Supabase!`
          : `Published "${ebookPayload.title}" to Supabase!`,
      );
    } else {
      toast.warning(`Saved "${ebookPayload.title}" locally (database sync pending).`);
    }

    resetForm();
    setActiveSubTab("catalog");
  };

  const handleGrantAccess = () => {
    if (!grantUserId || !grantEbookId) {
      toast.error("Please select a student and an ebook.");
      return;
    }

    const targetUser = users.find((u) => u.id === grantUserId);
    const targetBook = ebooks.find((b) => b.id === grantEbookId);

    const purchase: EbookPurchase = {
      id: `ep_admin_${Date.now()}`,
      userId: grantUserId,
      ebookId: grantEbookId,
      purchasedAt: new Date().toISOString(),
      amount: 0,
      reference: `ADMIN-GRANT-${Date.now().toString(36).toUpperCase()}`,
    };

    saveEbookPurchase(purchase, true);
    setPurchases((prev) => [
      purchase,
      ...prev.filter((p) => !(p.userId === purchase.userId && p.ebookId === purchase.ebookId)),
    ]);
    toast.success(`Granted full access for "${targetBook?.title}" to ${targetUser?.name || grantUserId}!`);
  };

  const handleRevokePurchase = async (purchaseId: string) => {
    try {
      await revokeEbookPurchase(purchaseId);
      setPurchases((prev) => prev.filter((p) => p.id !== purchaseId));
      toast.success("Ebook access record revoked in database.");
    } catch {
      toast.error("Failed to revoke access.");
    }
  };

  const handleDeregisterStudentDevice = async (userId: string, userName: string, deviceId: string) => {
    await deregisterDeviceAsync(userId, deviceId);
    setAllDevices((prev) => prev.filter((d) => !(d.userId === userId && d.deviceId === deviceId)));
    toast.success(`Deregistered device for ${userName}`);
  };

  // Compile all registered devices across students (live Supabase + local fallback)
  const studentDevices = React.useMemo(() => {
    const grouped = new Map<string, UserDevice[]>();
    const sourceDevices =
      allDevices.length > 0
        ? allDevices
        : users.flatMap((u) => getUserDevices(u.id));

    for (const dev of sourceDevices) {
      const list = grouped.get(dev.userId) || [];
      list.push(dev);
      grouped.set(dev.userId, list);
    }

    return Array.from(grouped.entries()).map(([uid, devices]) => {
      const matchedUser = users.find((u) => u.id === uid);
      return {
        user: matchedUser || {
          id: uid,
          name: uid,
          email: "External / Unmatched account",
          matricNumber: undefined,
        },
        devices,
      };
    });
  }, [users, allDevices]);

  const totalRevenue = purchases.reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <Card className="p-6 bg-gradient-to-r from-primary/10 via-background to-teal/10 border-primary/20">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-2xl">📚</span>
              <h2 className="text-lg font-bold text-foreground">
                HTML Ebook Publishing & DRM Licensing Center
              </h2>
              <Badge v="admin">Supabase Live</Badge>
            </div>
            <p className="mt-1 text-xs text-muted-foreground max-w-2xl leading-relaxed">
              Publish, edit, and delete HTML textbooks with tables, images, and code directly in Supabase, manage student licenses, and enforce the {MAX_ALLOWED_DEVICES}-device hardware limit per reader.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="text-right border-l pl-4 border-border">
              <div className="text-xs text-muted-foreground">Ebook Catalog</div>
              <div className="text-base font-bold text-foreground">{ebooks.length} Publications</div>
            </div>
            <div className="text-right border-l pl-4 border-border">
              <div className="text-xs text-muted-foreground">Active Licenses</div>
              <div className="text-base font-bold text-primary">{purchases.length} Issued</div>
            </div>
            <div className="text-right border-l pl-4 border-border">
              <div className="text-xs text-muted-foreground">Ebook Sales</div>
              <div className="text-base font-bold text-emerald-600">{formatNaira(totalRevenue)}</div>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => void refreshAllFromSupabase()}
              disabled={syncing}
              className="text-xs"
            >
              <RotateCcw className={`h-3 w-3 mr-1 ${syncing ? "animate-spin" : ""}`} />
              {syncing ? "Syncing..." : "Sync DB"}
            </Button>
          </div>
        </div>
      </Card>

      {/* Sub-Navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: "catalog", label: "Published Ebooks", icon: "📖", count: ebooks.length },
            { id: "purchases", label: "License & Purchase Grants", icon: "💳", count: purchases.length },
            { id: "devices", label: `${MAX_ALLOWED_DEVICES}-Device Hardware Audit`, icon: "📱", count: studentDevices.length },
            { id: "publish", label: editingEbookId ? "Edit Ebook" : "+ Publish New Ebook", icon: "✨" },
          ].map((tab) => {
            const active = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  if (tab.id === "publish" && activeSubTab !== "publish" && !editingEbookId) {
                    resetForm();
                  }
                  setActiveSubTab(tab.id as any);
                }}
                className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
                {typeof tab.count === "number" && (
                  <span className="ml-1 rounded-full bg-background/50 px-1.5 py-0.2 text-[10px]">
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {activeSubTab === "catalog" && (
          <div className="relative">
            <Search className="h-3.5 w-3.5 absolute left-2.5 top-2.5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search ebooks by title, course..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8 pr-3 py-1 text-xs rounded-lg border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary w-56"
            />
          </div>
        )}
      </div>

      {/* SUB-TAB 1: EBOOKS CATALOG */}
      {activeSubTab === "catalog" && (
        <div className="space-y-4">
          {ebooks.length === 0 ? (
            <Card className="p-8 text-center border-dashed border-2">
              <div className="text-3xl mb-2">📚</div>
              <h3 className="text-sm font-bold text-foreground">No Ebooks Published in Database Yet</h3>
              <p className="text-xs text-muted-foreground mt-1">
                Publish your first DRM-protected HTML textbook and it will appear immediately in the Ebooks Store.
              </p>
              <Button
                variant="lime"
                className="mt-4 text-xs font-bold"
                onClick={() => {
                  resetForm();
                  setActiveSubTab("publish");
                }}
              >
                + Publish First Ebook
              </Button>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {ebooks
                .filter((b) =>
                  !searchTerm ||
                  b.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                  b.courseCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
                  b.author.toLowerCase().includes(searchTerm.toLowerCase()),
                )
                .map((book) => {
                  const bookPurchases = purchases.filter((p) => p.ebookId === book.id);
                  return (
                    <Card key={book.id} className="flex flex-col justify-between overflow-hidden border">
                      <div>
                        {/* Spine Header */}
                        <div className={`p-4 bg-gradient-to-br ${book.coverGradient} text-white flex flex-col justify-between h-28`}>
                          <div className="flex items-center justify-between gap-2">
                            <span className="rounded bg-black/40 px-2 py-0.5 text-[10px] font-bold truncate">
                              {book.courseCode}
                            </span>
                            <span className="rounded bg-black/50 px-2 py-0.5 text-xs font-mono font-bold shrink-0">
                              {formatNaira(book.price)}
                            </span>
                          </div>
                          <h4 className="font-bold text-sm line-clamp-2">{book.title}</h4>
                        </div>

                        <div className="p-4 space-y-2">
                          <div className="flex items-center justify-between text-xs text-muted-foreground">
                            <span className="truncate">Author: <strong>{book.author}</strong></span>
                            <span className="shrink-0">{book.chapters.length} Chapters</span>
                          </div>
                          <p className="text-xs text-muted-foreground line-clamp-2">
                            {book.description}
                          </p>
                          <div className="pt-2 border-t text-[11px] text-muted-foreground flex items-center justify-between">
                            <span>Licenses: <strong className="text-primary">{bookPurchases.length}</strong></span>
                            <span className="text-emerald-600 font-medium">
                              DRM (Max {MAX_ALLOWED_DEVICES} Devices)
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="p-4 pt-2 border-t flex items-center justify-between gap-2">
                        <a
                          href={`/reader/${book.id}`}
                          target="_blank"
                          rel="noreferrer"
                          className="flex-1"
                        >
                          <Button variant="outline" className="w-full text-xs gap-1">
                            <Eye className="h-3 w-3" /> Preview
                          </Button>
                        </a>
                        <Button
                          variant="outline"
                          onClick={() => handleStartEdit(book)}
                          className="text-xs gap-1 px-2.5"
                          title="Edit Ebook"
                        >
                          <Edit className="h-3 w-3" /> Edit
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => void handleDeleteEbook(book)}
                          className="text-xs px-2.5 text-destructive hover:bg-destructive/10"
                          title="Delete Ebook from Supabase"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </Card>
                  );
                })}
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 2: PURCHASES & MANUAL ACCESS GRANTS */}
      {activeSubTab === "purchases" && (
        <div className="space-y-6">
          {/* Manual Access Grant Card */}
          <Card className="p-5 border-teal/30 bg-teal/5">
            <h3 className="text-sm font-bold text-foreground flex items-center gap-2 mb-2">
              <Plus className="h-4 w-4 text-teal" /> Grant Direct Student Ebook License (No Payment Required)
            </h3>
            <p className="text-xs text-muted-foreground mb-4">
              Administrators can manually assign full reading access for any published ebook directly to a student's account.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
              <div>
                <label className="text-[11px] font-semibold text-muted-foreground">Select Student / Registrant</label>
                <select
                  value={grantUserId}
                  onChange={(e) => setGrantUserId(e.target.value)}
                  className="w-full rounded-lg border border-border bg-background p-2 text-xs mt-1"
                >
                  {users.length === 0 && <option value="">No registered users</option>}
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.matricNumber ? `Matric: ${u.matricNumber}` : u.email})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-muted-foreground">Select Ebook Publication</label>
                <select
                  value={grantEbookId}
                  onChange={(e) => setGrantEbookId(e.target.value)}
                  className="w-full rounded-lg border border-border bg-background p-2 text-xs mt-1"
                >
                  {ebooks.length === 0 && <option value="">No ebooks published</option>}
                  {ebooks.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.courseCode} — {b.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <Button
                  variant="lime"
                  onClick={handleGrantAccess}
                  disabled={!grantUserId || !grantEbookId}
                  className="w-full text-xs font-bold"
                >
                  Grant Full Access
                </Button>
              </div>
            </div>
          </Card>

          {/* Active Licenses Table */}
          <Card className="p-4">
            <h3 className="text-sm font-bold text-foreground mb-3 flex items-center justify-between">
              <span>Active Ebook Access Licenses ({purchases.length})</span>
              <Button size="sm" variant="ghost" onClick={() => void refreshAllFromSupabase()} className="text-xs">
                <RotateCcw className="h-3 w-3 mr-1" /> Refresh
              </Button>
            </h3>

            {purchases.length === 0 ? (
              <div className="text-center py-8 text-xs text-muted-foreground">
                No purchases or granted licenses recorded yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b bg-muted/40 font-semibold text-muted-foreground">
                    <tr>
                      <th className="p-2.5">Student / Matric</th>
                      <th className="p-2.5">Ebook Title</th>
                      <th className="p-2.5">Course</th>
                      <th className="p-2.5">Amount</th>
                      <th className="p-2.5">Reference</th>
                      <th className="p-2.5">Granted / Purchased</th>
                      <th className="p-2.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {purchases.map((pur) => {
                      const student = users.find((u) => u.id === pur.userId);
                      const book = ebooks.find((b) => b.id === pur.ebookId);
                      return (
                        <tr key={pur.id} className="hover:bg-muted/30">
                          <td className="p-2.5">
                            <div className="font-semibold text-foreground">
                              {student?.name || pur.userId}
                            </div>
                            <div className="text-[11px] text-muted-foreground">
                              {student?.matricNumber ? `Matric: ${student.matricNumber}` : student?.email || pur.userId}
                            </div>
                          </td>
                          <td className="p-2.5 font-medium max-w-xs truncate">
                            {book?.title || pur.ebookId}
                          </td>
                          <td className="p-2.5">
                            <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-semibold">
                              {book?.courseCode || "—"}
                            </span>
                          </td>
                          <td className="p-2.5 font-mono font-semibold">
                            {pur.amount === 0 ? (
                              <span className="text-teal font-bold">Admin Grant ({formatNaira(0)})</span>
                            ) : (
                              formatNaira(pur.amount)
                            )}
                          </td>
                          <td className="p-2.5 font-mono text-[11px] text-muted-foreground">
                            {pur.reference}
                          </td>
                          <td className="p-2.5 text-muted-foreground text-[11px]">
                            {new Date(pur.purchasedAt).toLocaleDateString()}
                          </td>
                          <td className="p-2.5 text-right">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => void handleRevokePurchase(pur.id)}
                              className="text-[11px] text-destructive hover:bg-destructive/10"
                            >
                              Revoke
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      )}

      {/* SUB-TAB 3: HARDWARE DEVICE AUDIT */}
      {activeSubTab === "devices" && (
        <div className="space-y-4">
          <Card className="p-5 border-amber-500/30 bg-amber-500/5">
            <div className="flex items-start gap-3">
              <ShieldCheck className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-bold text-foreground">
                  Hardware DRM Device Limit Enforcement (Max {MAX_ALLOWED_DEVICES} Devices)
                </h3>
                <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                  Every subscriber who reads an ebook is bound to a maximum of {MAX_ALLOWED_DEVICES} verified hardware devices in Supabase.
                  Attempts to open a textbook on an extra device are rejected until an existing device is deregistered.
                  Administrators can remotely deregister lost or replaced devices below.
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <h3 className="text-sm font-bold text-foreground mb-3">
              Active Registered Devices ({studentDevices.length} accounts with devices)
            </h3>

            {studentDevices.length === 0 ? (
              <div className="text-center py-8 text-xs text-muted-foreground">
                No devices currently registered in Supabase. Devices are registered automatically when a reader opens an ebook.
              </div>
            ) : (
              <div className="space-y-4">
                {studentDevices.map(({ user, devices }) => (
                  <div key={user.id} className="p-4 rounded-xl border border-border bg-card/60 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-foreground">{user.name}</span>
                        {user.matricNumber && (
                          <span className="rounded bg-teal/15 text-teal px-2 py-0.5 text-[11px] font-mono font-bold">
                            Matric: {user.matricNumber}
                          </span>
                        )}
                        <span className="text-xs text-muted-foreground">({user.email})</span>
                      </div>
                      <Badge v={devices.length >= MAX_ALLOWED_DEVICES ? "admin" : "user"}>
                        {devices.length} / {MAX_ALLOWED_DEVICES} Devices Used
                      </Badge>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {devices.map((dev) => (
                        <div
                          key={dev.deviceId}
                          className="flex items-center justify-between p-3 rounded-lg border bg-muted/30"
                        >
                          <div className="flex items-center gap-2">
                            {dev.deviceType === "mobile" ||
                            dev.deviceName.toLowerCase().includes("phone") ||
                            dev.deviceName.toLowerCase().includes("mobile") ||
                            dev.deviceName.toLowerCase().includes("android") ? (
                              <Smartphone className="h-4 w-4 text-primary" />
                            ) : (
                              <Laptop className="h-4 w-4 text-primary" />
                            )}
                            <div>
                              <div className="text-xs font-semibold text-foreground">{dev.deviceName}</div>
                              <div className="text-[10px] text-muted-foreground">
                                Registered: {new Date(dev.registeredAt).toLocaleDateString()}
                              </div>
                            </div>
                          </div>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              void handleDeregisterStudentDevice(user.id, user.name, dev.deviceId)
                            }
                            className="text-[11px] text-destructive hover:bg-destructive/10"
                          >
                            Deregister
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}

      {/* SUB-TAB 4: PUBLISH OR EDIT EBOOK (DYNAMIC CHAPTERS) */}
      {activeSubTab === "publish" && (
        <Card className="p-6">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-foreground flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-primary" />
                {editingEbookId ? "Edit Published Ebook" : "Publish New Academic HTML Ebook"}
              </h3>
              <p className="text-xs text-muted-foreground mt-1">
                Stored directly in Supabase. Supports HTML tables, embedded images/SVG diagrams, and code blocks.
              </p>
            </div>
            {editingEbookId && (
              <Button variant="outline" size="sm" onClick={resetForm} className="text-xs">
                Switch to New Ebook
              </Button>
            )}
          </div>

          <form onSubmit={(e) => void handlePublishEbook(e)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Ebook Title *">
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter full book title"
                  required
                />
              </Field>

              <Field label="Course Code / Subject Name *">
                <Input
                  value={courseCode}
                  onChange={(e) => setCourseCode(e.target.value)}
                  placeholder="Enter course code and subject"
                  required
                />
              </Field>

              <Field label="Author Name *">
                <Input
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="Enter author name"
                  required
                />
              </Field>

              <Field label="Author Title / Affiliation">
                <Input
                  value={authorTitle}
                  onChange={(e) => setAuthorTitle(e.target.value)}
                  placeholder="Department or institution"
                />
              </Field>

              <Field label="Price (₦) *">
                <Input
                  type="number"
                  min={0}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="Enter price in Naira"
                  required
                />
              </Field>

              <Field label="Category">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as Ebook["category"])}
                  className="w-full rounded-lg border border-border bg-background p-2 text-xs"
                >
                  <option value="Textbooks">Textbooks</option>
                  <option value="Lab Manuals">Lab Manuals</option>
                  <option value="Lecture Series">Lecture Series</option>
                  <option value="Monographs">Monographs</option>
                </select>
              </Field>

              <Field label="Cover Theme">
                <select
                  value={coverGradient}
                  onChange={(e) => setCoverGradient(e.target.value)}
                  className="w-full rounded-lg border border-border bg-background p-2 text-xs"
                >
                  {COVER_THEMES.map((theme) => (
                    <option key={theme.value} value={theme.value}>
                      {theme.label}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Cover Icon (Emoji)">
                <Input
                  value={coverIcon}
                  onChange={(e) => setCoverIcon(e.target.value)}
                  placeholder="📖"
                />
              </Field>
            </div>

            <Field label="Book Summary / Overview">
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief summary of the topics, tables, diagrams, and code examples included..."
                className="w-full rounded-lg border border-border bg-background p-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary h-20"
              />
            </Field>

            {/* Dynamic Chapters Builder */}
            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-foreground">
                  Chapters ({chapters.length})
                </h4>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addChapterDraft}
                  className="text-xs gap-1"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Chapter
                </Button>
              </div>

              {chapters.map((ch, idx) => (
                <div
                  key={ch.id}
                  className={`p-4 rounded-xl border space-y-3 ${
                    ch.isFreePreview ? "border-primary/25 bg-primary/5" : "border-border bg-muted/20"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h5 className="text-xs font-bold text-foreground">
                      Chapter {idx + 1}
                    </h5>
                    <div className="flex items-center gap-3">
                      <label className="flex items-center gap-1.5 text-xs text-muted-foreground cursor-pointer">
                        <input
                          type="checkbox"
                          checked={ch.isFreePreview}
                          onChange={(e) =>
                            updateChapterDraft(idx, { isFreePreview: e.target.checked })
                          }
                        />
                        <span>Free Preview</span>
                      </label>
                      {chapters.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeChapterDraft(idx)}
                          className="text-xs text-destructive hover:bg-destructive/10 px-2 py-1"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <div className="sm:col-span-3">
                      <Field label={`Chapter ${idx + 1} Title *`}>
                        <Input
                          value={ch.title}
                          onChange={(e) => updateChapterDraft(idx, { title: e.target.value })}
                          placeholder={`Enter title for chapter ${idx + 1}`}
                          required
                        />
                      </Field>
                    </div>
                    <div>
                      <Field label="Read Time (mins)">
                        <Input
                          type="number"
                          min={1}
                          value={ch.readTimeMinutes}
                          onChange={(e) =>
                            updateChapterDraft(idx, { readTimeMinutes: e.target.value })
                          }
                        />
                      </Field>
                    </div>
                  </div>

                  <Field label={`Chapter ${idx + 1} HTML Content (supports <table>, <img>, <svg>, <pre><code>) *`}>
                    <textarea
                      value={ch.htmlContent}
                      onChange={(e) => updateChapterDraft(idx, { htmlContent: e.target.value })}
                      placeholder="<h2>Section Heading</h2><p>Paragraph text...</p><table>...</table><pre><code>...</code></pre>"
                      className="w-full rounded-lg border border-border bg-background p-2.5 font-mono text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary h-40"
                      required
                    />
                  </Field>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  resetForm();
                  setActiveSubTab("catalog");
                }}
              >
                Cancel
              </Button>
              <Button type="submit" variant="lime" className="font-bold">
                {editingEbookId ? "Save Changes to Supabase" : "Publish Ebook to Supabase"}
              </Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  );
}
