import React, { useState, useEffect } from "react";
import { toast } from "sonner";
import { Card, Badge, Button, Input, Field } from "@/components/ui-kit";
import {
  getAllEbooks,
  syncEbooksWithSupabase,
  publishEbook,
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
  CheckCircle,
  Users,
  Search,
  DollarSign,
  AlertTriangle,
  RotateCcw,
  Eye,
  FileCode,
  Download,
} from "lucide-react";

export function AdminEbookManager() {
  const users = useStore((s) => s.users);
  const [ebooks, setEbooks] = useState<Ebook[]>(() => getAllEbooks());
  const [purchases, setPurchases] = useState<EbookPurchase[]>(() => getStoredEbookPurchases());
  const [allDevices, setAllDevices] = useState<UserDevice[]>([]);
  const [syncing, setSyncing] = useState(false);

  const [activeSubTab, setActiveSubTab] = useState<"catalog" | "purchases" | "devices" | "publish">("catalog");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedEbookForDevices, setSelectedEbookForDevices] = useState<string>("All");

  // Publishing New Ebook Form State
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [authorTitle, setAuthorTitle] = useState("");
  const [courseCode, setCourseCode] = useState("");
  const [category, setCategory] = useState<Ebook["category"]>("Textbooks");
  const [price, setPrice] = useState("5000");
  const [description, setDescription] = useState("");
  const [coverGradient, setCoverGradient] = useState("from-emerald-700 to-teal-900");
  const [coverIcon, setCoverIcon] = useState("📖");
  const [chapter1Title, setChapter1Title] = useState("");
  const [chapter1Html, setChapter1Html] = useState("");
  const [chapter2Title, setChapter2Title] = useState("");
  const [chapter2Html, setChapter2Html] = useState("");

  // Manual Access Grant State
  const [grantUserId, setGrantUserId] = useState(users[0]?.id || "");
  const [grantEbookId, setGrantEbookId] = useState(ebooks[0]?.id || "");

  // Sync live ebooks, purchases, and registered devices from Supabase
  const refreshAllFromSupabase = async () => {
    setSyncing(true);
    try {
      const [remoteBooks, remotePurchases, remoteDevices] = await Promise.all([
        syncEbooksWithSupabase(),
        syncEbookPurchasesWithSupabase(),
        syncUserDevicesWithSupabase(),
      ]);
      if (remoteBooks.length > 0) setEbooks(remoteBooks);
      setPurchases(remotePurchases);
      setAllDevices(remoteDevices);
    } finally {
      setSyncing(false);
    }
  };

  useEffect(() => {
    void refreshAllFromSupabase();
  }, []);

  const refreshPurchases = () => {
    void refreshAllFromSupabase();
  };

  const handlePublishEbook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !author.trim() || !courseCode.trim() || !chapter1Title.trim() || !chapter1Html.trim()) {
      toast.error("Please fill in Title, Author, Course Code, and at least Chapter 1 content.");
      return;
    }

    const newId = `ebk-custom-${Date.now()}`;
    const chapters: EbookChapter[] = [
      {
        id: `ch-1-${Date.now()}`,
        title: chapter1Title.trim(),
        order: 1,
        readTimeMinutes: 15,
        isFreePreview: true,
        htmlContent: chapter1Html.trim(),
      },
    ];

    if (chapter2Title.trim() && chapter2Html.trim()) {
      chapters.push({
        id: `ch-2-${Date.now()}`,
        title: chapter2Title.trim(),
        order: 2,
        readTimeMinutes: 20,
        isFreePreview: false,
        htmlContent: chapter2Html.trim(),
      });
    }

    const newEbook: Ebook = {
      id: newId,
      title: title.trim(),
      author: author.trim(),
      authorTitle: authorTitle.trim() || "Course Lecturer / Industry Expert",
      courseCode: courseCode.trim().toUpperCase(),
      category,
      price: Math.max(0, parseInt(price, 10) || 5000),
      publishedDate: new Date().toISOString().slice(0, 10),
      totalPages: chapters.length * 35,
      previewChapterId: chapters[0].id,
      chapters,
      coverGradient,
      coverIcon,
      description: description.trim() || "Published academic interactive HTML ebook on GardiaLab.",
    };

    const updated = [newEbook, ...ebooks];
    setEbooks(updated);

    const syncedOk = await publishEbook(newEbook);
    if (syncedOk) {
      toast.success(`Published ebook "${title}" to Supabase database!`);
    } else {
      toast.success(`Published ebook "${title}" locally (will sync to database when online).`);
    }

    // Reset Form
    setTitle("");
    setAuthor("");
    setAuthorTitle("");
    setCourseCode("");
    setDescription("");
    setChapter1Title("");
    setChapter1Html("");
    setChapter2Title("");
    setChapter2Html("");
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
          name: uid === "usr_guest" ? "Guest Reader" : uid,
          email: "Unmatched account",
          matricNumber: undefined,
        },
        devices,
      };
    });
  }, [users, allDevices]);

  // Total ebook revenue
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
              <Badge v="admin">Admin Controlled</Badge>
            </div>
            <p className="mt-1 text-xs text-muted-foreground max-w-2xl leading-relaxed">
              Publish HTML textbooks, set ₦5000/monthly student pricing, manage multi-course titles, grant manual access by matriculation number, and enforce the 2-device registration limit per reader.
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
          </div>
        </div>
      </Card>

      {/* Sub-Navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: "catalog", label: "Published Ebooks", icon: "📖", count: ebooks.length },
            { id: "purchases", label: "License & Purchase Grants", icon: "💳", count: purchases.length },
            { id: "devices", label: "2-Device Hardware Audit", icon: "📱", count: studentDevices.length },
            { id: "publish", label: "+ Publish New Ebook", icon: "✨" },
          ].map((tab) => {
            const active = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSubTab(tab.id as any)}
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {ebooks
              .filter((b) =>
                !searchTerm ||
                b.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                b.courseCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
                b.author.toLowerCase().includes(searchTerm.toLowerCase())
              )
              .map((book) => {
                const bookPurchases = purchases.filter((p) => p.ebookId === book.id);
                return (
                  <Card key={book.id} className="flex flex-col justify-between overflow-hidden border">
                    <div>
                      {/* Spine Header */}
                      <div className={`p-4 bg-gradient-to-br ${book.coverGradient} text-white flex flex-col justify-between h-28`}>
                        <div className="flex items-center justify-between">
                          <span className="rounded bg-black/40 px-2 py-0.5 text-[10px] font-bold">
                            {book.courseCode}
                          </span>
                          <span className="rounded bg-black/50 px-2 py-0.5 text-xs font-mono font-bold">
                            {formatNaira(book.price)}
                          </span>
                        </div>
                        <h4 className="font-bold text-sm line-clamp-2">{book.title}</h4>
                      </div>

                      <div className="p-4 space-y-2">
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>Author: <strong>{book.author}</strong></span>
                          <span>{book.chapters.length} Chapters</span>
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-2">
                          {book.description}
                        </p>
                        <div className="pt-2 border-t text-[11px] text-muted-foreground flex items-center justify-between">
                          <span>Licenses: <strong className="text-primary">{bookPurchases.length}</strong></span>
                          <span className="text-emerald-600 font-medium">DRM Protected (Max 2 Devices)</span>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 pt-0 border-t flex items-center justify-between gap-2 mt-2">
                      <a
                        href={`/reader/${book.id}`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex-1"
                      >
                        <Button variant="outline" className="w-full text-xs gap-1">
                          <Eye className="h-3 w-3" /> Preview Reader
                        </Button>
                      </a>
                    </div>
                  </Card>
                );
              })}
          </div>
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
              Administrators can manually assign full reading access for any publication directly to a student's account by name or matriculation number.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
              <div>
                <label className="text-[11px] font-semibold text-muted-foreground">Select Student / Registrant</label>
                <select
                  value={grantUserId}
                  onChange={(e) => setGrantUserId(e.target.value)}
                  className="w-full rounded-lg border border-border bg-background p-2 text-xs mt-1"
                >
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
              <Button size="sm" variant="ghost" onClick={refreshPurchases} className="text-xs">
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
                              {student?.name || "Student"}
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
                              {book?.courseCode || "General"}
                            </span>
                          </td>
                          <td className="p-2.5 font-mono font-semibold">
                            {pur.amount === 0 ? (
                              <span className="text-teal font-bold">Admin Grant (₦0)</span>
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
                              onClick={() => handleRevokePurchase(pur.id)}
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

      {/* SUB-TAB 3: 2-DEVICE HARDWARE AUDIT */}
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
                  Every subscriber who reads an ebook is fingerprint-bound to a maximum of 2 devices (e.g. 1 Laptop and 1 Phone).
                  Attempts to open the textbook on a 3rd device are rejected until one device is deregistered.
                  Administrators can remotely reset or deregister compromised devices below.
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <h3 className="text-sm font-bold text-foreground mb-3">
              Active Registered Student Devices ({studentDevices.length} users with devices)
            </h3>

            {studentDevices.length === 0 ? (
              <div className="text-center py-8 text-xs text-muted-foreground">
                No student devices currently registered. Devices are automatically fingerprinted upon opening any ebook reader.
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
                            {dev.deviceName.toLowerCase().includes("phone") || dev.deviceName.toLowerCase().includes("mobile") || dev.deviceName.toLowerCase().includes("android") ? (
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

      {/* SUB-TAB 4: PUBLISH NEW EBOOK */}
      {activeSubTab === "publish" && (
        <Card className="p-6">
          <div className="mb-6">
            <h3 className="text-base font-bold text-foreground flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-primary" /> Publish New Academic HTML Ebook
            </h3>
            <p className="text-xs text-muted-foreground mt-1">
              Create and release a new publication on the GardiaLab electronic bookshelf. HTML format preserves rich interactive code samples, math formulas, and charts.
            </p>
          </div>

          <form onSubmit={handlePublishEbook} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Ebook Title *">
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Advanced Petroleum Reservoir Simulation & Python"
                  required
                />
              </Field>

              <Field label="Course Code / Subject Name *">
                <Input
                  value={courseCode}
                  onChange={(e) => setCourseCode(e.target.value)}
                  placeholder="e.g. GSY303 - Gas Technology or CSC201"
                  required
                />
              </Field>

              <Field label="Author Name & Credentials *">
                <Input
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="e.g. Prof. Oladimeji Kazeem, FNSE"
                  required
                />
              </Field>

              <Field label="Author Title / Affiliation">
                <Input
                  value={authorTitle}
                  onChange={(e) => setAuthorTitle(e.target.value)}
                  placeholder="e.g. Department of Chemical & Petroleum Engineering"
                />
              </Field>

              <Field label="Price (₦) *">
                <Input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="5000"
                  required
                />
              </Field>

              <Field label="Category">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  className="w-full rounded-lg border border-border bg-background p-2 text-xs"
                >
                  <option value="Textbooks">Textbooks</option>
                  <option value="Lab Manuals">Lab Manuals</option>
                  <option value="Lecture Series">Lecture Series</option>
                  <option value="Monographs">Monographs</option>
                </select>
              </Field>
            </div>

            <Field label="Book Summary / Overview">
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief summary of the course topics, exercises, and target audience..."
                className="w-full rounded-lg border border-border bg-background p-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary h-20"
              />
            </Field>

            {/* Chapter 1: Free Preview */}
            <div className="p-4 rounded-xl border border-primary/20 bg-primary/5 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-foreground">
                  Chapter 1 (Free Preview Chapter) *
                </h4>
                <Badge v="user">Accessible without purchase</Badge>
              </div>

              <Field label="Chapter 1 Title *">
                <Input
                  value={chapter1Title}
                  onChange={(e) => setChapter1Title(e.target.value)}
                  placeholder="e.g. Chapter 1: Introduction to Gas Conditioning & Thermodynamic Principles"
                  required
                />
              </Field>

              <Field label="Chapter 1 HTML Content *">
                <textarea
                  value={chapter1Html}
                  onChange={(e) => setChapter1Html(e.target.value)}
                  placeholder="<h3>1.1 Fundamentals</h3><p>Natural gas processing begins with...</p><pre><code># Sample code snippet</code></pre>"
                  className="w-full rounded-lg border border-border bg-background p-2.5 font-mono text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary h-36"
                  required
                />
              </Field>
            </div>

            {/* Chapter 2: Full Curriculum */}
            <div className="p-4 rounded-xl border border-border bg-muted/20 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-foreground">
                  Chapter 2 (Protected Chapter - Requires Purchase / License)
                </h4>
                <Badge v="admin">DRM Protected</Badge>
              </div>

              <Field label="Chapter 2 Title">
                <Input
                  value={chapter2Title}
                  onChange={(e) => setChapter2Title(e.target.value)}
                  placeholder="e.g. Chapter 2: TEG Dehydration Column Kinetics & Practical Calculations"
                />
              </Field>

              <Field label="Chapter 2 HTML Content">
                <textarea
                  value={chapter2Html}
                  onChange={(e) => setChapter2Html(e.target.value)}
                  placeholder="<h3>2.1 Glycol Circulation</h3><p>The circulation rate of triethylene glycol is calculated as...</p>"
                  className="w-full rounded-lg border border-border bg-background p-2.5 font-mono text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary h-36"
                />
              </Field>
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setActiveSubTab("catalog")}
              >
                Cancel
              </Button>
              <Button type="submit" variant="lime" className="font-bold">
                Publish Ebook to Catalog
              </Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  );
}
