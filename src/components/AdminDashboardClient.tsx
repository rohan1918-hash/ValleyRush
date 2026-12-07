"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  FolderKanban,
  Globe,
  LockKeyhole,
  MessageSquare,
  Package,
  Plus,
  ScrollText,
  Trash2,
  Upload,
  Users,
} from "lucide-react";
import { dedupedGetJson, invalidateClientCache } from "@/lib/client-fetch";
import type {
  AuditLog,
  AvailabilityStatus,
  Category,
  ContactMessage,
  ContactStatus,
  Product,
  ProductSpec,
  PublicUser,
  SiteSettings,
} from "@/lib/db/types";
import { formatPrice } from "./Formatters";
import { SmartImage } from "./SmartImage";

type AdminTab = "overview" | "products" | "categories" | "website" | "users" | "messages" | "logs" | "security";

interface AdminDashboardClientProps {
  currentAdminId: string;
  initialProducts: Product[];
  initialCategories: Category[];
  initialSettings: SiteSettings;
  initialUsers: PublicUser[];
  initialMessages: ContactMessage[];
  initialLogs: AuditLog[];
}

export function AdminDashboardClient({
  currentAdminId,
  initialProducts,
  initialCategories,
  initialSettings,
  initialUsers,
  initialMessages,
  initialLogs,
}: AdminDashboardClientProps) {
  const [tab, setTab] = useState<AdminTab>("overview");
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);
  const [users, setUsers] = useState<PublicUser[]>(initialUsers);
  const [messages, setMessages] = useState<ContactMessage[]>(initialMessages);
  const [logs, setLogs] = useState<AuditLog[]>(initialLogs);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);

  const reloadOverview = async () => {
    invalidateClientCache("/api/admin/overview");
    try {
      const data = await dedupedGetJson<{
        products: Product[];
        categories: Category[];
        settings: SiteSettings;
        users: PublicUser[];
        messages: ContactMessage[];
        auditLogs: AuditLog[];
      }>("/api/admin/overview", { ttlMs: 0, cacheStore: "no-store" });
      setProducts(data.products);
      setCategories(data.categories);
      setSettings(data.settings);
      setUsers(data.users);
      setMessages(data.messages);
      setLogs(data.auditLogs);
    } catch {
      // keep current UI state if transient refresh fails
    }
  };

  const showNotice = (msg: string) => {
    setError(null);
    setNotice(msg);
  };

  const showError = (msg: string) => {
    setNotice(null);
    setError(msg);
  };

  /* -------------------- Image Upload Helper -------------------- */
  const uploadImageFile = async (file: File): Promise<string | null> => {
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch("/api/admin/upload", {
      method: "POST",
      body: formData,
    });
    const data = (await res.json()) as { url?: string; error?: string };
    if (!res.ok || !data.url) {
      showError(data.error ?? "Image upload failed.");
      return null;
    }
    return data.url;
  };

  /* -------------------- Product Form State -------------------- */
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [pName, setPName] = useState("");
  const [pSlug, setPSlug] = useState("");
  const [pCategoryId, setPCategoryId] = useState(initialCategories[0]?.id ?? "");
  const [pShortDesc, setPShortDesc] = useState("");
  const [pDesc, setPDesc] = useState("");
  const [pPrice, setPPrice] = useState("");
  const [pCurrency, setPCurrency] = useState("INR");
  const [pShowPrice, setPShowPrice] = useState(true);
  const [pAvailability, setPAvailability] = useState<AvailabilityStatus>("in_stock");
  const [pFeatured, setPFeatured] = useState(false);
  const [pImageUrl, setPImageUrl] = useState("/images/cat-groceries.jpg");
  const [pSpecs, setPSpecs] = useState<ProductSpec[]>([{ label: "", value: "" }]);
  const [pSaving, setPSaving] = useState(false);

  const resetProductForm = () => {
    setEditingProductId(null);
    setPName("");
    setPSlug("");
    setPCategoryId(categories[0]?.id ?? "");
    setPShortDesc("");
    setPDesc("");
    setPPrice("");
    setPCurrency("INR");
    setPShowPrice(true);
    setPAvailability("in_stock");
    setPFeatured(false);
    setPImageUrl("/images/cat-groceries.jpg");
    setPSpecs([{ label: "", value: "" }]);
  };

  const startEditProduct = (p: Product) => {
    setEditingProductId(p.id);
    setPName(p.name);
    setPSlug(p.slug);
    setPCategoryId(p.categoryId);
    setPShortDesc(p.shortDescription);
    setPDesc(p.description);
    setPPrice(p.price !== null ? String(p.price) : "");
    setPCurrency(p.currency);
    setPShowPrice(p.showPrice);
    setPAvailability(p.availability);
    setPFeatured(p.featured);
    setPImageUrl(p.imageUrl);
    setPSpecs(p.specs.length > 0 ? p.specs : [{ label: "", value: "" }]);
    setTab("products");
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setPSaving(true);
    setError(null);
    setNotice(null);

    const payload = {
      name: pName,
      slug: pSlug,
      categoryId: pCategoryId,
      shortDescription: pShortDesc,
      description: pDesc,
      price: pPrice.trim() ? Number(pPrice) : null,
      currency: pCurrency,
      showPrice: pShowPrice,
      availability: pAvailability,
      featured: pFeatured,
      imageUrl: pImageUrl,
      specs: pSpecs.filter((s) => s.label.trim() && s.value.trim()),
    };

    try {
      const endpoint = editingProductId
        ? `/api/admin/products/${editingProductId}`
        : "/api/admin/products";
      const res = await fetch(endpoint, {
        method: editingProductId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        showError(data.error ?? "Unable to save product.");
        return;
      }
      await reloadOverview();
      showNotice(editingProductId ? "Product updated." : "Product created.");
      resetProductForm();
    } finally {
      setPSaving(false);
    }
  };

  const handleDeleteProduct = async (id: string, name: string) => {
    if (!window.confirm(`Delete "${name}" permanently?`)) return;
    const prevProducts = products;
    setProducts((list) => list.filter((item) => item.id !== id));
    showNotice(`Deleted product "${name}".`);
    try {
      const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
      if (!res.ok) {
        setProducts(prevProducts);
        showError("Unable to delete product.");
        return;
      }
      await reloadOverview();
    } catch {
      setProducts(prevProducts);
      showError("Network error while deleting product.");
    }
  };

  /* -------------------- Category Form State -------------------- */
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [cName, setCName] = useState("");
  const [cSlug, setCSlug] = useState("");
  const [cDesc, setCDesc] = useState("");
  const [cImageUrl, setCImageUrl] = useState("/images/cat-groceries.jpg");
  const [cSortOrder, setCSortOrder] = useState("0");
  const [cSaving, setCSaving] = useState(false);

  const resetCategoryForm = () => {
    setEditingCatId(null);
    setCName("");
    setCSlug("");
    setCDesc("");
    setCImageUrl("/images/cat-groceries.jpg");
    setCSortOrder("0");
  };

  const startEditCategory = (c: Category) => {
    setEditingCatId(c.id);
    setCName(c.name);
    setCSlug(c.slug);
    setCDesc(c.description);
    setCImageUrl(c.imageUrl);
    setCSortOrder(String(c.sortOrder));
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setCSaving(true);
    setError(null);
    setNotice(null);

    try {
      const endpoint = editingCatId
        ? `/api/admin/categories/${editingCatId}`
        : "/api/admin/categories";
      const res = await fetch(endpoint, {
        method: editingCatId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: cName,
          slug: cSlug,
          description: cDesc,
          imageUrl: cImageUrl,
          sortOrder: Number(cSortOrder) || 0,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        showError(data.error ?? "Unable to save category.");
        return;
      }
      await reloadOverview();
      showNotice(editingCatId ? "Category updated." : "Category created.");
      resetCategoryForm();
    } finally {
      setCSaving(false);
    }
  };

  const handleDeleteCategory = async (id: string, name: string) => {
    if (
      !window.confirm(
        `Delete category "${name}"? Any products belonging to this category will also be deleted.`
      )
    ) {
      return;
    }
    const prevCategories = categories;
    const prevProducts = products;
    setCategories((list) => list.filter((c) => c.id !== id));
    setProducts((list) => list.filter((p) => p.categoryId !== id));
    showNotice(`Deleted category "${name}".`);
    try {
      const res = await fetch(`/api/admin/categories/${id}`, { method: "DELETE" });
      if (!res.ok) {
        setCategories(prevCategories);
        setProducts(prevProducts);
        showError("Unable to delete category.");
        return;
      }
      await reloadOverview();
    } catch {
      setCategories(prevCategories);
      setProducts(prevProducts);
      showError("Network error while deleting category.");
    }
  };

  /* -------------------- Website & APK Settings State -------------------- */
  const [siteForm, setSiteForm] = useState({
    heroTitle: settings.heroTitle,
    heroSubtitle: settings.heroSubtitle,
    brandIntroTitle: settings.brandIntroTitle,
    brandIntroBody: settings.brandIntroBody,
    orderingAnnouncement: settings.orderingAnnouncement,
    apkUrl: settings.apkUrl,
    apkVersion: settings.apkVersion,
    apkNotes: settings.apkNotes,
    supportPhone: settings.supportPhone,
    supportEmail: settings.supportEmail,
    supportHours: settings.supportHours,
    bannerText: settings.bannerText,
    bannerEnabled: settings.bannerEnabled,
  });
  const [savingSite, setSavingSite] = useState(false);

  const handleSaveSiteSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSite(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(siteForm),
      });
      const data = (await res.json()) as { settings?: SiteSettings; error?: string };
      if (!res.ok || !data.settings) {
        showError(data.error ?? "Unable to save website settings.");
        return;
      }
      await reloadOverview();
      showNotice("Website content, support info, and APK settings saved.");
    } finally {
      setSavingSite(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPasswordSaving(true);
    setNotice(null);
    setError(null);
    try {
      const res = await fetch("/api/account/password", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        showError(data.error ?? "Unable to change password.");
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      showNotice("Password changed. Other signed-in sessions have been signed out.");
    } catch {
      showError("Network error while changing password.");
    } finally {
      setPasswordSaving(false);
    }
  };

  /* -------------------- User & Message Updates -------------------- */
  const handleToggleUserStatus = async (u: PublicUser) => {
    const nextStatus = u.status === "active" ? "suspended" : "active";
    const prevUsers = users;
    setUsers((list) => list.map((item) => (item.id === u.id ? { ...item, status: nextStatus } : item)));
    showNotice(`Updated ${u.email} to ${nextStatus}.`);
    try {
      const res = await fetch(`/api/admin/users/${u.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setUsers(prevUsers);
        showError(data.error ?? "Unable to update user.");
        return;
      }
      await reloadOverview();
    } catch {
      setUsers(prevUsers);
      showError("Network error while updating user status.");
    }
  };

  const handleToggleUserRole = async (u: PublicUser) => {
    const nextRole = u.role === "admin" ? "user" : "admin";
    const prevUsers = users;
    setUsers((list) => list.map((item) => (item.id === u.id ? { ...item, role: nextRole } : item)));
    showNotice(`Updated ${u.email} role to ${nextRole}.`);
    try {
      const res = await fetch(`/api/admin/users/${u.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: nextRole }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setUsers(prevUsers);
        showError(data.error ?? "Unable to update role.");
        return;
      }
      await reloadOverview();
    } catch {
      setUsers(prevUsers);
      showError("Network error while updating user role.");
    }
  };

  const handleUpdateMessage = async (
    id: string,
    status: ContactStatus,
    adminNotes: string
  ) => {
    const prevMessages = messages;
    setMessages((list) =>
      list.map((m) => (m.id === id ? { ...m, status, adminNotes } : m))
    );
    showNotice("Support request updated.");
    try {
      const res = await fetch(`/api/admin/messages/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, adminNotes }),
      });
      if (!res.ok) {
        setMessages(prevMessages);
        showError("Unable to update support request.");
        return;
      }
      await reloadOverview();
    } catch {
      setMessages(prevMessages);
      showError("Network error while updating support request.");
    }
  };

  const openMessagesCount = messages.filter((m) => m.status !== "resolved").length;

  const tabs: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] =
    [
      { id: "overview", label: "Overview", icon: CheckCircle2 },
      { id: "products", label: `Products (${products.length})`, icon: Package },
      { id: "categories", label: `Categories (${categories.length})`, icon: FolderKanban },
      { id: "website", label: "Website & APK", icon: Globe },
      { id: "security", label: "Security", icon: LockKeyhole },
      { id: "users", label: `Users (${users.length})`, icon: Users },
      { id: "messages", label: `Support (${openMessagesCount})`, icon: MessageSquare },
      { id: "logs", label: "Audit Logs", icon: ScrollText },
    ];

  return (
    <div>
      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#D2D2D7] pb-4">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTab(t.id);
                setNotice(null);
                setError(null);
              }}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-colors ${
                active
                  ? "bg-[#1D1D1F] text-white"
                  : "bg-[#F5F5F7] text-[#1D1D1F] hover:bg-[#E8E8ED]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {notice && (
        <div className="mt-5 rounded-xl border border-[#0071E3]/30 bg-[#F5F5F7] px-4 py-3 text-xs font-medium text-[#142B55]">
          {notice}
        </div>
      )}
      {error && (
        <div className="mt-5 rounded-xl border border-[#D2D2D7] bg-[#F5F5F7] px-4 py-3 text-xs font-medium text-[#1D1D1F]">
          {error}
        </div>
      )}

      {/* ADMIN SECURITY */}
      {tab === "security" && (
        <form onSubmit={handleChangePassword} className="mt-8 max-w-2xl space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-[#1D1D1F]">Change admin password</h2>
            <p className="mt-1 text-sm text-[#6E6E73]">
              Confirm your current password and choose a new one. Your other signed-in sessions will be ended.
            </p>
          </div>
          <div className="space-y-4 rounded-xl border border-[#D2D2D7] p-6">
            <div>
              <label htmlFor="admin-current-password" className="block text-xs font-medium text-[#1D1D1F]">
                Current password
              </label>
              <input
                id="admin-current-password"
                type="password"
                autoComplete="current-password"
                required
                maxLength={128}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#D2D2D7] px-3.5 py-2 text-sm focus:border-[#0071E3] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="admin-new-password" className="block text-xs font-medium text-[#1D1D1F]">
                New password
              </label>
              <input
                id="admin-new-password"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                maxLength={128}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#D2D2D7] px-3.5 py-2 text-sm focus:border-[#0071E3] focus:outline-none"
              />
              <p className="mt-1 text-xs text-[#6E6E73]">Use at least 8 characters, including a letter and a number.</p>
            </div>
            <div>
              <label htmlFor="admin-confirm-password" className="block text-xs font-medium text-[#1D1D1F]">
                Confirm new password
              </label>
              <input
                id="admin-confirm-password"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                maxLength={128}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#D2D2D7] px-3.5 py-2 text-sm focus:border-[#0071E3] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={passwordSaving || !currentPassword || !newPassword || !confirmPassword}
              className="rounded-full bg-[#0071E3] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#0062C4] disabled:opacity-50"
            >
              {passwordSaving ? "Changing password..." : "Change password"}
            </button>
          </div>
        </form>
      )}

      {/* OVERVIEW */}
      {tab === "overview" && (
        <div className="mt-8 space-y-10">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Total Products", value: products.length },
              { label: "Categories", value: categories.length },
              { label: "Registered Users", value: users.length },
              { label: "Open Support Requests", value: openMessagesCount },
            ].map((stat) => (
              <div key={stat.label} className="rounded-xl bg-[#F5F5F7] p-6">
                <p className="text-xs font-medium text-[#6E6E73]">{stat.label}</p>
                <p className="mt-2 text-3xl font-semibold tracking-tight text-[#1D1D1F]">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-[#D2D2D7] p-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#635BFF]">
                  APK Ordering Status
                </p>
                <p className="mt-1 text-base font-semibold text-[#1D1D1F]">
                  {settings.apkUrl
                    ? `Active link: ${settings.apkUrl}`
                    : "Awaiting official APK URL"}
                </p>
                <p className="mt-1 text-xs text-[#6E6E73]">
                  Configure the official Android APK download/app link inside Website & APK.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTab("website")}
                className="rounded-full bg-[#0071E3] px-5 py-2 text-xs font-medium text-white hover:bg-[#0062C4]"
              >
                Configure APK Link
              </button>
            </div>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-[#1D1D1F]">Recent Activity</h2>
            <div className="mt-3 divide-y divide-[#D2D2D7] rounded-xl border border-[#D2D2D7]">
              {logs.slice(0, 8).map((log) => (
                <div
                  key={log.id}
                  className="flex flex-col justify-between gap-2 px-5 py-3.5 text-xs sm:flex-row sm:items-center"
                >
                  <div>
                    <span className="font-semibold text-[#1D1D1F]">{log.action}</span>
                    <span className="mx-2 text-[#6E6E73]">&middot;</span>
                    <span className="text-[#6E6E73]">{log.details || log.entityType}</span>
                  </div>
                  <div className="text-[#6E6E73]">
                    {log.actorEmail} &middot; {new Date(log.createdAt).toLocaleString()}
                  </div>
                </div>
              ))}
              {logs.length === 0 && (
                <p className="px-5 py-6 text-xs text-[#6E6E73]">No audit events recorded yet.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* PRODUCTS */}
      {tab === "products" && (
        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <form
            onSubmit={handleSaveProduct}
            className="space-y-4 rounded-xl border border-[#D2D2D7] p-6 lg:col-span-5"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-[#1D1D1F]">
                {editingProductId ? "Edit Product" : "Add New Product"}
              </h2>
              {editingProductId && (
                <button
                  type="button"
                  onClick={resetProductForm}
                  className="text-xs font-medium text-[#0071E3] hover:underline"
                >
                  Cancel edit
                </button>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1D1D1F]">Product name</label>
              <input
                type="text"
                required
                value={pName}
                onChange={(e) => setPName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#D2D2D7] px-3.5 py-2 text-sm focus:border-[#0071E3] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#1D1D1F]">Category</label>
                <select
                  required
                  value={pCategoryId}
                  onChange={(e) => setPCategoryId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#D2D2D7] bg-white px-3 py-2 text-sm focus:border-[#0071E3] focus:outline-none"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1D1D1F]">Availability</label>
                <select
                  value={pAvailability}
                  onChange={(e) => setPAvailability(e.target.value as AvailabilityStatus)}
                  className="mt-1 w-full rounded-xl border border-[#D2D2D7] bg-white px-3 py-2 text-sm focus:border-[#0071E3] focus:outline-none"
                >
                  <option value="in_stock">Available</option>
                  <option value="limited">Limited Availability</option>
                  <option value="coming_soon">Coming Soon</option>
                  <option value="out_of_stock">Currently Unavailable</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1D1D1F]">
                Custom URL slug (optional)
              </label>
              <input
                type="text"
                value={pSlug}
                onChange={(e) => setPSlug(e.target.value)}
                placeholder="auto-generated-from-name"
                className="mt-1 w-full rounded-xl border border-[#D2D2D7] px-3.5 py-2 text-sm focus:border-[#0071E3] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#1D1D1F]">Price</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={pPrice}
                  onChange={(e) => setPPrice(e.target.value)}
                  placeholder="Optional"
                  className="mt-1 w-full rounded-xl border border-[#D2D2D7] px-3.5 py-2 text-sm focus:border-[#0071E3] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1D1D1F]">Currency</label>
                <input
                  type="text"
                  maxLength={6}
                  value={pCurrency}
                  onChange={(e) => setPCurrency(e.target.value.toUpperCase())}
                  className="mt-1 w-full rounded-xl border border-[#D2D2D7] px-3.5 py-2 text-sm focus:border-[#0071E3] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center gap-6 text-xs">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={pShowPrice}
                  onChange={(e) => setPShowPrice(e.target.checked)}
                  className="h-4 w-4 accent-[#0071E3]"
                />
                <span>Display price</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={pFeatured}
                  onChange={(e) => setPFeatured(e.target.checked)}
                  className="h-4 w-4 accent-[#0071E3]"
                />
                <span>Featured on homepage</span>
              </label>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1D1D1F]">
                Short summary
              </label>
              <input
                type="text"
                required
                value={pShortDesc}
                onChange={(e) => setPShortDesc(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#D2D2D7] px-3.5 py-2 text-sm focus:border-[#0071E3] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1D1D1F]">
                Full description
              </label>
              <textarea
                rows={4}
                required
                value={pDesc}
                onChange={(e) => setPDesc(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#D2D2D7] px-3.5 py-2 text-sm focus:border-[#0071E3] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1D1D1F]">
                Product image (upload or URL)
              </label>
              <div className="mt-1 flex items-center gap-2">
                <input
                  type="text"
                  required
                  value={pImageUrl}
                  onChange={(e) => setPImageUrl(e.target.value)}
                  className="w-full rounded-xl border border-[#D2D2D7] px-3.5 py-2 text-xs focus:border-[#0071E3] focus:outline-none"
                />
                <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-[#D2D2D7] px-3 py-2 text-xs font-medium hover:border-[#1D1D1F]">
                  <Upload className="h-3.5 w-3.5" />
                  <span>Upload</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const url = await uploadImageFile(file);
                      if (url) setPImageUrl(url);
                    }}
                  />
                </label>
              </div>
              {pImageUrl && (
                <div className="relative mt-2 h-24 w-32 overflow-hidden rounded-lg bg-[#F5F5F7]">
                  <SmartImage
                    src={pImageUrl}
                    alt="Preview"
                    fill
                    sizes="128px"
                    className="object-cover"
                  />
                </div>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="block text-xs font-medium text-[#1D1D1F]">
                  Specifications
                </label>
                <button
                  type="button"
                  onClick={() => setPSpecs([...pSpecs, { label: "", value: "" }])}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#0071E3] hover:underline"
                >
                  <Plus className="h-3 w-3" /> Add row
                </button>
              </div>
              <div className="mt-2 space-y-2">
                {pSpecs.map((spec, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Label"
                      value={spec.label}
                      onChange={(e) => {
                        const copy = [...pSpecs];
                        copy[idx] = { ...copy[idx], label: e.target.value };
                        setPSpecs(copy);
                      }}
                      className="w-1/2 rounded-lg border border-[#D2D2D7] px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Value"
                      value={spec.value}
                      onChange={(e) => {
                        const copy = [...pSpecs];
                        copy[idx] = { ...copy[idx], value: e.target.value };
                        setPSpecs(copy);
                      }}
                      className="w-1/2 rounded-lg border border-[#D2D2D7] px-2.5 py-1.5 text-xs"
                    />
                    {pSpecs.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setPSpecs(pSpecs.filter((_, i) => i !== idx))}
                        className="text-[#6E6E73] hover:text-[#1D1D1F]"
                        aria-label="Remove spec row"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={pSaving}
              className="w-full rounded-full bg-[#0071E3] py-2.5 text-xs font-medium text-white hover:bg-[#0062C4] disabled:opacity-50"
            >
              {pSaving
                ? "Saving..."
                : editingProductId
                  ? "Update Product"
                  : "Create Product"}
            </button>
          </form>

          <div className="space-y-3 lg:col-span-7">
            <h2 className="text-lg font-semibold text-[#1D1D1F]">
              Catalog ({products.length})
            </h2>
            <div className="divide-y divide-[#D2D2D7] rounded-xl border border-[#D2D2D7]">
              {products.map((p) => {
                const priceLabel = formatPrice(p.price, p.currency, p.showPrice);
                return (
                  <div key={p.id} className="flex items-center justify-between gap-4 p-4">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-[#F5F5F7]">
                        <SmartImage
                          src={p.imageUrl}
                          alt={p.name}
                          fill
                          sizes="56px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/products/${p.slug}`}
                            className="truncate text-sm font-medium text-[#1D1D1F] hover:text-[#0071E3]"
                          >
                            {p.name}
                          </Link>
                          {p.featured && (
                            <span className="rounded-full bg-[#F5F5F7] px-2 py-0.5 text-[10px] font-medium text-[#0071E3]">
                              Featured
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#6E6E73]">
                          {p.categoryName} &middot; {p.availability.replace("_", " ")}
                          {priceLabel ? ` · ${priceLabel}` : ""}
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => startEditProduct(p)}
                        className="rounded-full border border-[#D2D2D7] px-3 py-1 text-xs font-medium hover:border-[#1D1D1F]"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(p.id, p.name)}
                        className="rounded-full border border-[#D2D2D7] px-3 py-1 text-xs text-[#6E6E73] hover:border-[#1D1D1F] hover:text-[#1D1D1F]"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* CATEGORIES */}
      {tab === "categories" && (
        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <form
            onSubmit={handleSaveCategory}
            className="space-y-4 rounded-xl border border-[#D2D2D7] p-6 lg:col-span-5"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-[#1D1D1F]">
                {editingCatId ? "Edit Category" : "Add New Category"}
              </h2>
              {editingCatId && (
                <button
                  type="button"
                  onClick={resetCategoryForm}
                  className="text-xs font-medium text-[#0071E3] hover:underline"
                >
                  Cancel edit
                </button>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1D1D1F]">Category name</label>
              <input
                type="text"
                required
                value={cName}
                onChange={(e) => setCName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#D2D2D7] px-3.5 py-2 text-sm focus:border-[#0071E3] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#1D1D1F]">Slug (optional)</label>
                <input
                  type="text"
                  value={cSlug}
                  onChange={(e) => setCSlug(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#D2D2D7] px-3.5 py-2 text-sm focus:border-[#0071E3] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1D1D1F]">Sort order</label>
                <input
                  type="number"
                  min="0"
                  value={cSortOrder}
                  onChange={(e) => setCSortOrder(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#D2D2D7] px-3.5 py-2 text-sm focus:border-[#0071E3] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1D1D1F]">Description</label>
              <textarea
                rows={3}
                required
                value={cDesc}
                onChange={(e) => setCDesc(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#D2D2D7] px-3.5 py-2 text-sm focus:border-[#0071E3] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1D1D1F]">
                Category image (upload or URL)
              </label>
              <div className="mt-1 flex items-center gap-2">
                <input
                  type="text"
                  required
                  value={cImageUrl}
                  onChange={(e) => setCImageUrl(e.target.value)}
                  className="w-full rounded-xl border border-[#D2D2D7] px-3.5 py-2 text-xs focus:border-[#0071E3] focus:outline-none"
                />
                <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-[#D2D2D7] px-3 py-2 text-xs font-medium hover:border-[#1D1D1F]">
                  <Upload className="h-3.5 w-3.5" />
                  <span>Upload</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const url = await uploadImageFile(file);
                      if (url) setCImageUrl(url);
                    }}
                  />
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={cSaving}
              className="w-full rounded-full bg-[#0071E3] py-2.5 text-xs font-medium text-white hover:bg-[#0062C4] disabled:opacity-50"
            >
              {cSaving
                ? "Saving..."
                : editingCatId
                  ? "Update Category"
                  : "Create Category"}
            </button>
          </form>

          <div className="space-y-3 lg:col-span-7">
            <h2 className="text-lg font-semibold text-[#1D1D1F]">
              Categories ({categories.length})
            </h2>
            <div className="divide-y divide-[#D2D2D7] rounded-xl border border-[#D2D2D7]">
              {categories.map((c) => (
                <div key={c.id} className="flex items-center justify-between gap-4 p-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-[#F5F5F7]">
                      <SmartImage
                        src={c.imageUrl}
                        alt={c.name}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[#1D1D1F]">{c.name}</p>
                      <p className="text-xs text-[#6E6E73]">
                        /{c.slug} &middot; {c.productCount ?? 0} products &middot; order{" "}
                        {c.sortOrder}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => startEditCategory(c)}
                      className="rounded-full border border-[#D2D2D7] px-3 py-1 text-xs font-medium hover:border-[#1D1D1F]"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteCategory(c.id, c.name)}
                      className="rounded-full border border-[#D2D2D7] px-3 py-1 text-xs text-[#6E6E73] hover:border-[#1D1D1F] hover:text-[#1D1D1F]"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* WEBSITE & APK SETTINGS */}
      {tab === "website" && (
        <form onSubmit={handleSaveSiteSettings} className="mt-8 max-w-3xl space-y-8">
          <div className="rounded-xl border border-[#D2D2D7] bg-[#F5F5F7] p-6 space-y-4">
            <h2 className="text-lg font-semibold text-[#1D1D1F]">
              Official Valley Rush APK Configuration
            </h2>
            <p className="text-xs text-[#6E6E73]">
              Paste the official APK download or deep link here. Leave blank while awaiting the
              release URL.
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#1D1D1F]">
                  Official APK URL (https://...)
                </label>
                <input
                  type="url"
                  value={siteForm.apkUrl}
                  onChange={(e) => setSiteForm({ ...siteForm, apkUrl: e.target.value })}
                  placeholder="https://..."
                  className="mt-1 w-full rounded-xl border border-[#D2D2D7] bg-white px-3.5 py-2 text-sm focus:border-[#0071E3] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1D1D1F]">APK Version Label</label>
                <input
                  type="text"
                  value={siteForm.apkVersion}
                  onChange={(e) => setSiteForm({ ...siteForm, apkVersion: e.target.value })}
                  placeholder="e.g. v1.0.0 Android"
                  className="mt-1 w-full rounded-xl border border-[#D2D2D7] bg-white px-3.5 py-2 text-sm focus:border-[#0071E3] focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#1D1D1F]">APK Notes</label>
              <textarea
                rows={2}
                value={siteForm.apkNotes}
                onChange={(e) => setSiteForm({ ...siteForm, apkNotes: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#D2D2D7] bg-white px-3.5 py-2 text-sm focus:border-[#0071E3] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-4 rounded-xl border border-[#D2D2D7] p-6">
            <h2 className="text-lg font-semibold text-[#1D1D1F]">Homepage & Announcements</h2>

            <div>
              <label className="block text-xs font-medium text-[#1D1D1F]">Hero Heading</label>
              <input
                type="text"
                required
                value={siteForm.heroTitle}
                onChange={(e) => setSiteForm({ ...siteForm, heroTitle: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#D2D2D7] px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1D1D1F]">Hero Description</label>
              <textarea
                rows={2}
                required
                value={siteForm.heroSubtitle}
                onChange={(e) => setSiteForm({ ...siteForm, heroSubtitle: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#D2D2D7] px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1D1D1F]">
                Brand Introduction Title
              </label>
              <input
                type="text"
                required
                value={siteForm.brandIntroTitle}
                onChange={(e) => setSiteForm({ ...siteForm, brandIntroTitle: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#D2D2D7] px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1D1D1F]">
                Brand Introduction Text
              </label>
              <textarea
                rows={3}
                required
                value={siteForm.brandIntroBody}
                onChange={(e) => setSiteForm({ ...siteForm, brandIntroBody: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#D2D2D7] px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1D1D1F]">
                Ordering Announcement Copy
              </label>
              <textarea
                rows={2}
                required
                value={siteForm.orderingAnnouncement}
                onChange={(e) =>
                  setSiteForm({ ...siteForm, orderingAnnouncement: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-[#D2D2D7] px-3.5 py-2 text-sm"
              />
            </div>

            <div className="border-t border-[#D2D2D7] pt-4 space-y-3">
              <label className="flex items-center gap-2 text-xs font-medium text-[#1D1D1F] cursor-pointer">
                <input
                  type="checkbox"
                  checked={siteForm.bannerEnabled}
                  onChange={(e) =>
                    setSiteForm({ ...siteForm, bannerEnabled: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#0071E3]"
                />
                <span>Show top announcement banner</span>
              </label>
              <input
                type="text"
                value={siteForm.bannerText}
                onChange={(e) => setSiteForm({ ...siteForm, bannerText: e.target.value })}
                placeholder="Top announcement banner text"
                className="w-full rounded-xl border border-[#D2D2D7] px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div className="space-y-4 rounded-xl border border-[#D2D2D7] p-6">
            <h2 className="text-lg font-semibold text-[#1D1D1F]">Support Information</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-[#1D1D1F]">Support Phone</label>
                <input
                  type="text"
                  required
                  value={siteForm.supportPhone}
                  onChange={(e) => setSiteForm({ ...siteForm, supportPhone: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#D2D2D7] px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1D1D1F]">Support Email</label>
                <input
                  type="email"
                  required
                  value={siteForm.supportEmail}
                  onChange={(e) => setSiteForm({ ...siteForm, supportEmail: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#D2D2D7] px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1D1D1F]">Support Hours</label>
                <input
                  type="text"
                  required
                  value={siteForm.supportHours}
                  onChange={(e) => setSiteForm({ ...siteForm, supportHours: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#D2D2D7] px-3.5 py-2 text-sm"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={savingSite}
            className="rounded-full bg-[#0071E3] px-8 py-3 text-sm font-medium text-white hover:bg-[#0062C4] disabled:opacity-50"
          >
            {savingSite ? "Saving..." : "Save Website & APK Settings"}
          </button>
        </form>
      )}

      {/* USERS */}
      {tab === "users" && (
        <div className="mt-8">
          <h2 className="text-lg font-semibold text-[#1D1D1F]">Registered Users ({users.length})</h2>
          <div className="mt-4 divide-y divide-[#D2D2D7] rounded-xl border border-[#D2D2D7]">
            {users.map((u) => {
              const isSelf = u.id === currentAdminId;
              return (
                <div
                  key={u.id}
                  className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-[#1D1D1F]">{u.fullName}</p>
                      <span className="rounded-full bg-[#F5F5F7] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#142B55]">
                        {u.role}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium ${
                          u.status === "active"
                            ? "bg-[#F5F5F7] text-[#0071E3]"
                            : "bg-[#1D1D1F] text-white"
                        }`}
                      >
                        {u.status}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#6E6E73]">
                      {u.email} &middot; {u.emailVerified ? "Verified" : "Unverified"} &middot;
                      Joined {new Date(u.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  {!isSelf && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleUserRole(u)}
                        className="rounded-full border border-[#D2D2D7] px-3 py-1 text-xs font-medium hover:border-[#1D1D1F]"
                      >
                        {u.role === "admin" ? "Set User" : "Make Admin"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleUserStatus(u)}
                        className="rounded-full border border-[#D2D2D7] px-3 py-1 text-xs font-medium hover:border-[#1D1D1F]"
                      >
                        {u.status === "active" ? "Suspend" : "Activate"}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUPPORT MESSAGES */}
      {tab === "messages" && (
        <div className="mt-8 space-y-4">
          <h2 className="text-lg font-semibold text-[#1D1D1F]">
            Customer Support Inquiries ({messages.length})
          </h2>
          {messages.length === 0 ? (
            <p className="rounded-xl bg-[#F5F5F7] p-8 text-sm text-[#6E6E73]">
              No customer contact submissions yet.
            </p>
          ) : (
            <div className="space-y-4">
              {messages.map((m) => (
                <SupportMessageCard
                  key={m.id}
                  message={m}
                  onSave={handleUpdateMessage}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* AUDIT LOGS */}
      {tab === "logs" && (
        <div className="mt-8">
          <h2 className="text-lg font-semibold text-[#1D1D1F]">Security & Admin Audit Logs</h2>
          <div className="mt-4 divide-y divide-[#D2D2D7] rounded-xl border border-[#D2D2D7]">
            {logs.map((log) => (
              <div
                key={log.id}
                className="flex flex-col justify-between gap-2 px-5 py-3.5 text-xs sm:flex-row sm:items-center"
              >
                <div>
                  <span className="font-semibold text-[#1D1D1F]">{log.action}</span>
                  <span className="mx-2 text-[#6E6E73]">&middot;</span>
                  <span className="text-[#6E6E73]">{log.details}</span>
                </div>
                <div className="text-[#6E6E73]">
                  {log.actorEmail} &middot; {new Date(log.createdAt).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function SupportMessageCard({
  message,
  onSave,
}: {
  message: ContactMessage;
  onSave: (id: string, status: ContactStatus, notes: string) => Promise<void>;
}) {
  const [status, setStatus] = useState<ContactStatus>(message.status);
  const [notes, setNotes] = useState(message.adminNotes);
  const [saving, setSaving] = useState(false);

  return (
    <div className="rounded-xl border border-[#D2D2D7] p-6">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-base font-semibold text-[#1D1D1F]">{message.subject}</h3>
          <p className="text-xs text-[#6E6E73]">
            {message.name} &middot; {message.email} &middot; {message.phone}
          </p>
        </div>
        <span className="text-xs text-[#6E6E73]">
          {new Date(message.createdAt).toLocaleString()}
        </span>
      </div>

      <p className="mt-4 rounded-lg bg-[#F5F5F7] p-4 text-sm leading-relaxed text-[#1D1D1F]">
        {message.message}
      </p>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as ContactStatus)}
          className="rounded-full border border-[#D2D2D7] bg-white px-4 py-2 text-xs font-medium"
        >
          <option value="new">New</option>
          <option value="in_progress">In Progress</option>
          <option value="resolved">Resolved</option>
        </select>
        <input
          type="text"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Internal admin note..."
          className="flex-1 rounded-xl border border-[#D2D2D7] px-3.5 py-2 text-xs focus:border-[#0071E3] focus:outline-none"
        />
        <button
          type="button"
          disabled={saving}
          onClick={async () => {
            setSaving(true);
            await onSave(message.id, status, notes);
            setSaving(false);
          }}
          className="rounded-full bg-[#1D1D1F] px-5 py-2 text-xs font-medium text-white hover:bg-[#0071E3] disabled:opacity-50"
        >
          {saving ? "Saving..." : "Update"}
        </button>
      </div>
    </div>
  );
}
