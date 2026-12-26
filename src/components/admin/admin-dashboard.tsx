"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type {
  AdminFolder,
  AdminMedia,
  AdminOrder,
  FolderKind,
  OrderStatus,
} from "@/lib/admin-types";
import type { AnalyticsSummary } from "@/lib/admin-store";
import type { GmailInfo } from "@/lib/gmail";
import type { ProjectBook, ProjectPatch } from "@/lib/project-types";
import { AdminDashboardPanel } from "./admin-dashboard-panel";
import { AdminMediaPanel } from "./admin-media-panel";
import { AdminOrdersPanel } from "./admin-orders-panel";
import { AdminProjectsPanel } from "./admin-projects-panel";
import { AdminSheetsPanel } from "./admin-sheets-panel";
import { AdminShell, type StorageInfo } from "./admin-shell";
import { AdminToastProvider, useAdminToast } from "./admin-toast";
import {
  type AdminTab,
  isAdminTab,
  readStoredTab,
  writeStoredTab,
} from "./admin-utils";

function AdminDashboardInner() {
  const router = useRouter();
  const { toast } = useAdminToast();
  const [tab, setTab] = useState<AdminTab>("dashboard");
  const [tabReady, setTabReady] = useState(false);
  const [folders, setFolders] = useState<AdminFolder[]>([]);
  const [media, setMedia] = useState<AdminMedia[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [book, setBook] = useState<ProjectBook | null>(null);
  const [gmail, setGmail] = useState<GmailInfo | null>(null);
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [storage, setStorage] = useState<StorageInfo | null>(null);
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [sheetsKey, setSheetsKey] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<{
    current: number;
    total: number;
  } | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setTab(readStoredTab());
    setTabReady(true);
  }, []);

  const loadAll = useCallback(async () => {
    setError(null);
    const [foldersRes, mediaRes, ordersRes, analyticsRes, projectsRes] = await Promise.all([
      fetch("/api/admin/folders"),
      fetch("/api/admin/media"),
      fetch("/api/admin/orders"),
      fetch("/api/admin/analytics"),
      fetch("/api/admin/projects"),
    ]);

    if (
      foldersRes.status === 401 ||
      mediaRes.status === 401 ||
      ordersRes.status === 401 ||
      analyticsRes.status === 401 ||
      projectsRes.status === 401
    ) {
      router.replace("/admin/login");
      return;
    }

    const foldersData = (await foldersRes.json()) as {
      folders?: AdminFolder[];
      storage?: StorageInfo;
      error?: string;
    };
    const mediaData = (await mediaRes.json()) as {
      media?: AdminMedia[];
      storage?: StorageInfo;
      error?: string;
    };
    const ordersData = (await ordersRes.json()) as {
      orders?: AdminOrder[];
      gmail?: GmailInfo;
      error?: string;
    };
    const analyticsData = (await analyticsRes.json()) as {
      analytics?: AnalyticsSummary;
      error?: string;
    };

    const projectsData = (await projectsRes.json()) as ProjectBook & {
      error?: string;
    };

    if (!foldersRes.ok) {
      throw new Error(foldersData.error || "Failed to load folders.");
    }
    if (!mediaRes.ok) {
      throw new Error(mediaData.error || "Failed to load media.");
    }
    if (!ordersRes.ok) {
      throw new Error(ordersData.error || "Failed to load orders.");
    }
    if (!analyticsRes.ok) {
      throw new Error(analyticsData.error || "Failed to load analytics.");
    }

    if (!projectsRes.ok) {
      throw new Error(projectsData.error || "Failed to load projects.");
    }

    setBook(projectsData);
    setFolders(foldersData.folders || []);
    setMedia(mediaData.media || []);
    setOrders(ordersData.orders || []);
    setGmail(ordersData.gmail || null);
    setAnalytics(analyticsData.analytics || null);
    setStorage(foldersData.storage || mediaData.storage || null);
    setSelectedFolderId((prev) => {
      if (prev && (foldersData.folders || []).some((f) => f.id === prev)) {
        return prev;
      }
      return foldersData.folders?.[0]?.id ?? null;
    });
  }, [router]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        await loadAll();
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to load admin data."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadAll]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/") return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        target?.isContentEditable
      ) {
        return;
      }
      e.preventDefault();
      if (tab !== "orders") {
        setTab("orders");
        writeStoredTab("orders");
      }
      window.setTimeout(() => searchRef.current?.focus(), 50);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [tab]);

  async function refresh() {
    setRefreshing(true);
    try {
      await loadAll();
      setSheetsKey((n) => n + 1);
      toast("Desk refreshed");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to refresh.";
      setError(message);
      toast(message, "error");
    } finally {
      setRefreshing(false);
    }
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  }

  async function createFolder(name: string, kind: FolderKind) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/folders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, kind }),
      });
      const data = (await res.json()) as {
        folder?: AdminFolder;
        error?: string;
      };
      if (!res.ok) throw new Error(data.error || "Could not create folder.");
      await loadAll();
      if (data.folder) setSelectedFolderId(data.folder.id);
      toast("Folder created");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not create folder.";
      setError(message);
      toast(message, "error");
    } finally {
      setBusy(false);
    }
  }

  async function removeFolder(id: string) {
    if (!confirm("Delete this folder and all media inside it?")) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/admin/folders?id=${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Could not delete folder.");
      await loadAll();
      toast("Folder deleted");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not delete folder.";
      setError(message);
      toast(message, "error");
    } finally {
      setBusy(false);
    }
  }

  async function onUpload(files: FileList | File[]) {
    if (!selectedFolderId) return;
    const list = Array.from(files);
    if (!list.length) return;
    setBusy(true);
    setError(null);
    setUploadProgress({ current: 0, total: list.length });
    try {
      for (let i = 0; i < list.length; i++) {
        const file = list[i]!;
        setUploadProgress({ current: i + 1, total: list.length });
        const form = new FormData();
        form.set("folderId", selectedFolderId);
        form.set("file", file);
        const res = await fetch("/api/admin/media", {
          method: "POST",
          body: form,
        });
        const data = (await res.json()) as { error?: string };
        if (!res.ok) {
          throw new Error(data.error || `Upload failed for ${file.name}.`);
        }
      }
      await loadAll();
      toast(
        list.length === 1 ? "Upload complete" : `${list.length} files uploaded`
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : "Upload failed.";
      setError(message);
      toast(message, "error");
    } finally {
      setBusy(false);
      setUploadProgress(null);
    }
  }

  async function removeMedia(id: string) {
    if (!confirm("Delete this media item?")) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/admin/media?id=${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Could not delete media.");
      await loadAll();
      toast("Media deleted");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not delete media.";
      setError(message);
      toast(message, "error");
    } finally {
      setBusy(false);
    }
  }

  async function setOrderStatus(id: string, status: OrderStatus) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Could not update order.");
      await loadAll();
      toast(
        status === "archived"
          ? "Order archived"
          : status === "done"
            ? "Marked done"
            : status === "read"
              ? "In progress"
              : "Order updated"
      );
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not update order.";
      setError(message);
      toast(message, "error");
    } finally {
      setBusy(false);
    }
  }

  /** True once the email has gone, even if refreshing the list then fails. */
  async function sendReply(
    id: string,
    subject: string,
    message: string
  ): Promise<boolean> {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/orders/reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, subject, message }),
      });
      const data = (await res.json()) as {
        order?: AdminOrder;
        saved?: boolean;
        error?: string;
      };
      if (!res.ok) throw new Error(data.error || "The email was not sent.");
      const updated = data.order;
      if (updated) {
        setOrders((prev) => prev.map((o) => (o.id === id ? updated : o)));
      }
      toast(
        data.saved === false
          ? "Email sent, but no copy was saved here. It is in your Gmail Sent folder."
          : "Email sent"
      );
      return true;
    } catch (err) {
      const text =
        err instanceof Error ? err.message : "The email was not sent.";
      setError(text);
      toast(text, "error");
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function changeProjects(
    init: RequestInit,
    query = ""
  ): Promise<(ProjectBook & { changedId?: string }) | null> {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/projects${query}`, {
        headers: { "Content-Type": "application/json" },
        ...init,
      });
      if (res.status === 401) {
        router.replace("/admin/login");
        return null;
      }
      const data = (await res.json()) as ProjectBook & {
        changedId?: string;
        error?: string;
      };
      if (!res.ok) throw new Error(data.error || "Could not save.");
      setBook({
        projects: data.projects,
        report: data.report,
        advice: data.advice,
      });
      return data;
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not save.", "error");
      return null;
    } finally {
      setBusy(false);
    }
  }

  async function saveProject(patch: ProjectPatch): Promise<string | null> {
    const data = await changeProjects({
      method: "POST",
      body: JSON.stringify(patch),
    });
    return data?.changedId ?? null;
  }

  async function orderToProject(order: AdminOrder) {
    const id = await saveProject({
      orderId: order.id,
      title: order.inquiryType ? `${order.name}, ${order.inquiryType}` : order.name,
      client: order.name,
      kind: "client",
      stage: "planned",
      next: "Reply to the client and agree the brief",
      note: order.message || "Came in through the website",
    });
    if (id) toast("Added to your projects");
  }

  async function copyEmail(email: string) {
    try {
      await navigator.clipboard.writeText(email);
      toast("Email copied");
    } catch {
      toast("Could not copy email", "error");
    }
  }

  function onTabChange(value: string) {
    const next: AdminTab = isAdminTab(value) ? value : "dashboard";
    setTab(next);
    writeStoredTab(next);
  }

  const pendingCount = orders.filter((o) => o.status === "new").length;

  return (
    <AdminShell
      storage={storage}
      refreshing={refreshing || loading}
      onRefresh={() => void refresh()}
      onLogout={() => void logout()}
    >
      {error ? (
        <div className="mt-5 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {error}
        </div>
      ) : null}

      {loading || !tabReady ? (
        <div className="mt-24 flex items-center justify-center gap-3 text-obsidian-300">
          <Loader2 className="h-5 w-5 animate-spin text-accent" />
          Opening desk…
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="mt-8 space-y-8"
        >
          <Tabs value={tab} onValueChange={onTabChange}>
            <TabsList className="max-w-full gap-0 overflow-x-auto sm:gap-1 border-accent/15 bg-obsidian-950/50">
              <TabsTrigger value="dashboard" className="px-2.5 text-[13px] tracking-normal sm:px-6 sm:text-sm sm:tracking-wide">Dashboard</TabsTrigger>
              <TabsTrigger value="projects" className="px-2.5 text-[13px] tracking-normal sm:px-6 sm:text-sm sm:tracking-wide">Projects</TabsTrigger>
              <TabsTrigger value="sheets" className="px-2.5 text-[13px] tracking-normal sm:px-6 sm:text-sm sm:tracking-wide">Sheets</TabsTrigger>
              <TabsTrigger value="orders" className="px-2.5 text-[13px] tracking-normal sm:px-6 sm:text-sm sm:tracking-wide">
                Orders
                {pendingCount > 0 ? (
                  <span className="ml-2 rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold text-obsidian-950">
                    {pendingCount}
                  </span>
                ) : null}
              </TabsTrigger>
              <TabsTrigger value="media" className="px-2.5 text-[13px] tracking-normal sm:px-6 sm:text-sm sm:tracking-wide">Media</TabsTrigger>
            </TabsList>

            <div className="mt-8">
              <AnimatePresence mode="wait">
                <motion.div
                  key={tab}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                >
                  {tab === "dashboard" ? (
                    <AdminDashboardPanel
                      analytics={analytics}
                      orders={orders}
                      onOpenOrders={() => {
                        setTab("orders");
                        writeStoredTab("orders");
                      }}
                    />
                  ) : tab === "projects" ? (
                    <AdminProjectsPanel
                      book={book ?? { projects: [], report: { enabled: true } }}
                      busy={busy}
                      onSave={saveProject}
                      onDelete={async (id) =>
                        Boolean(
                          await changeProjects(
                            { method: "DELETE" },
                            `?id=${encodeURIComponent(id)}`
                          )
                        )
                      }
                      onReportChange={async (reportEnabled) => {
                        await changeProjects({
                          method: "PATCH",
                          body: JSON.stringify({ reportEnabled }),
                        });
                      }}
                    />
                  ) : tab === "sheets" ? (
                    <AdminSheetsPanel key={sheetsKey} />
                  ) : tab === "media" ? (
                    <AdminMediaPanel
                      folders={folders}
                      media={media}
                      selectedFolderId={selectedFolderId}
                      onSelectFolder={setSelectedFolderId}
                      busy={busy}
                      uploadsEnabled={Boolean(storage?.uploadsEnabled)}
                      uploadProgress={uploadProgress}
                      onCreateFolder={createFolder}
                      onRemoveFolder={removeFolder}
                      onUpload={onUpload}
                      onRemoveMedia={removeMedia}
                    />
                  ) : (
                    <AdminOrdersPanel
                      orders={orders}
                      busy={busy}
                      gmail={gmail}
                      projectOrderIds={(book?.projects ?? []).flatMap((p) =>
                        p.orderId ? [p.orderId] : []
                      )}
                      onMakeProject={orderToProject}
                      onSendReply={sendReply}
                      onStatusChange={setOrderStatus}
                      onCopyEmail={copyEmail}
                      searchRef={searchRef}
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </Tabs>
        </motion.div>
      )}
    </AdminShell>
  );
}

export function AdminDashboard() {
  return (
    <AdminToastProvider>
      <AdminDashboardInner />
    </AdminToastProvider>
  );
}
