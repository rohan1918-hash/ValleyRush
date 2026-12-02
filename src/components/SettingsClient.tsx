"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, ShieldAlert } from "lucide-react";
import type { PublicUser, UserPreferences } from "@/lib/db/types";
import { useAuth } from "./AuthContext";

export function SettingsClient({ initialUser }: { initialUser: PublicUser }) {
  const router = useRouter();
  const { setUser, logout } = useAuth();
  const [userState, setUserState] = useState<PublicUser>(initialUser);

  // Profile
  const [fullName, setFullName] = useState(initialUser.fullName);
  const [email, setEmail] = useState(initialUser.email);
  const [phone, setPhone] = useState(initialUser.phone);
  const [profileNotice, setProfileNotice] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  // Email verification resend
  const [verifyLinkToken, setVerifyLinkToken] = useState<string | null>(null);
  const [verifyNotice, setVerifyNotice] = useState<string | null>(null);
  const [verifyError, setVerifyError] = useState<string | null>(null);

  // Password
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordNotice, setPasswordNotice] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [savingPassword, setSavingPassword] = useState(false);

  // Preferences, notifications, language, privacy
  const [prefs, setPrefs] = useState<UserPreferences>(initialUser.preferences);
  const [prefsNotice, setPrefsNotice] = useState<string | null>(null);
  const [prefsError, setPrefsError] = useState<string | null>(null);
  const [savingPrefs, setSavingPrefs] = useState(false);

  // Delete account
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState("");
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileNotice(null);
    setProfileError(null);
    const prevUser = userState;
    const optimisticUser: PublicUser = { ...userState, fullName, email, phone };
    setUserState(optimisticUser);
    setUser(optimisticUser);
    setSavingProfile(true);
    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, phone }),
      });
      const data = (await res.json()) as { user?: PublicUser; error?: string };
      if (!res.ok || !data.user) {
        setUserState(prevUser);
        setUser(prevUser);
        setProfileError(data.error ?? "Unable to update profile.");
        return;
      }
      setUserState(data.user);
      setUser(data.user);
      setProfileNotice("Profile saved.");
    } catch {
      setUserState(prevUser);
      setUser(prevUser);
      setProfileError("Network error while saving profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleResendVerification = async () => {
    setVerifyNotice(null);
    setVerifyError(null);
    try {
      const res = await fetch("/api/auth/verify-email", { method: "PUT" });
      const data = (await res.json()) as { verificationToken?: string; error?: string; sent?: boolean };
      if (!res.ok) {
        setVerifyError(data.error ?? "Unable to send a verification link.");
        return;
      }
      if (data.verificationToken) setVerifyLinkToken(data.verificationToken);
      setVerifyNotice(data.sent ? "Verification email sent." : "Verification link generated.");
    } catch {
      setVerifyError("Network error while requesting a verification link.");
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordNotice(null);
    setPasswordError(null);
    setSavingPassword(true);
    try {
      const res = await fetch("/api/account/password", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setPasswordError(data.error ?? "Unable to update password.");
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordNotice("Password updated and active sessions rotated.");
    } finally {
      setSavingPassword(false);
    }
  };

  const savePreferences = async (nextPrefs: UserPreferences) => {
    const prevPrefs = prefs;
    const prevUser = userState;
    setPrefs(nextPrefs);
    const optimisticUser = { ...userState, preferences: nextPrefs };
    setUserState(optimisticUser);
    setUser(optimisticUser);
    setPrefsNotice("Saving...");
    setPrefsError(null);
    setSavingPrefs(true);
    try {
      const res = await fetch("/api/account/preferences", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nextPrefs),
      });
      const data = (await res.json()) as { user?: PublicUser; error?: string };
      if (res.ok && data.user) {
        setUserState(data.user);
        setUser(data.user);
        setPrefsNotice("Preferences saved.");
      } else {
        setPrefs(prevPrefs);
        setUserState(prevUser);
        setUser(prevUser);
        setPrefsNotice(null);
        setPrefsError(data.error ?? "Unable to save preferences.");
      }
    } catch {
      setPrefs(prevPrefs);
      setUserState(prevUser);
      setUser(prevUser);
      setPrefsNotice(null);
      setPrefsError("Network error while saving preferences.");
    } finally {
      setSavingPrefs(false);
    }
  };

  const handleExportAccountData = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      account: {
        id: userState.id,
        fullName: userState.fullName,
        email: userState.email,
        phone: userState.phone,
        role: userState.role,
        emailVerified: userState.emailVerified,
        preferences: prefs,
        createdAt: userState.createdAt,
      },
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "valley-rush-account-data.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDeleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setDeleteError(null);
    setDeleting(true);
    try {
      const res = await fetch("/api/account/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: deletePassword, confirmation: deleteConfirm }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setDeleteError(data.error ?? "Unable to delete account.");
        return;
      }
      await logout();
      router.push("/");
      router.refresh();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-12">
      {/* Profile Management */}
      <section className="border-t border-[#D2D2D7] pt-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-4">
            <h2 className="text-lg font-semibold text-[#1D1D1F]">Profile</h2>
            <p className="mt-1 text-xs leading-relaxed text-[#6E6E73]">
              Update your name, contact email, and optional phone number.
            </p>
            <div className="mt-4 flex items-center gap-2 text-xs">
              {userState.emailVerified ? (
                <span className="inline-flex items-center gap-1 font-medium text-[#0071E3]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Email verified
                </span>
              ) : (
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1 font-medium text-[#635BFF]">
                    <ShieldAlert className="h-3.5 w-3.5" />
                    Email unverified
                  </span>
                  <button
                    type="button"
                    onClick={handleResendVerification}
                    className="block text-xs font-medium text-[#0071E3] hover:underline"
                  >
                    Generate verification link
                  </button>
                  {verifyLinkToken && (
                    <Link
                      href={`/verify-email?token=${encodeURIComponent(verifyLinkToken)}`}
                      className="block text-xs text-[#1D1D1F] underline"
                    >
                      Verify now &rarr;
                    </Link>
                  )}
                  {verifyNotice && <p role="status" className="text-xs text-[#0071E3]">{verifyNotice}</p>}
                  {verifyError && <p role="alert" className="text-xs text-[#9B1C1C]">{verifyError}</p>}
                </div>
              )}
            </div>
          </div>

          <form onSubmit={handleProfileSave} className="space-y-4 md:col-span-8">
            {profileError && (
              <p className="rounded-xl bg-[#F5F5F7] px-4 py-2.5 text-xs text-[#1D1D1F]">
                {profileError}
              </p>
            )}
            {profileNotice && (
              <p className="rounded-xl bg-[#F5F5F7] px-4 py-2.5 text-xs font-medium text-[#0071E3]">
                {profileNotice}
              </p>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#1D1D1F]">Full name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#D2D2D7] px-4 py-2.5 text-sm text-[#1D1D1F] focus:border-[#0071E3] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1D1D1F]">Email address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#D2D2D7] px-4 py-2.5 text-sm text-[#1D1D1F] focus:border-[#0071E3] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1D1D1F]">
                Phone number (optional)
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+974 ..."
                className="mt-1.5 w-full rounded-xl border border-[#D2D2D7] px-4 py-2.5 text-sm text-[#1D1D1F] focus:border-[#0071E3] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="rounded-full bg-[#1D1D1F] px-6 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#0071E3] disabled:opacity-50"
            >
              {savingProfile ? "Saving..." : "Save Profile"}
            </button>
          </form>
        </div>
      </section>

      {/* Change Password */}
      <section className="border-t border-[#D2D2D7] pt-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-4">
            <h2 className="text-lg font-semibold text-[#1D1D1F]">Change Password</h2>
            <p className="mt-1 text-xs leading-relaxed text-[#6E6E73]">
              Keep your account protected with a strong password containing letters and numbers.
            </p>
          </div>

          <form onSubmit={handlePasswordChange} className="space-y-4 md:col-span-8">
            {passwordError && (
              <p className="rounded-xl bg-[#F5F5F7] px-4 py-2.5 text-xs text-[#1D1D1F]">
                {passwordError}
              </p>
            )}
            {passwordNotice && (
              <p className="rounded-xl bg-[#F5F5F7] px-4 py-2.5 text-xs font-medium text-[#0071E3]">
                {passwordNotice}
              </p>
            )}

            <div>
              <label className="block text-xs font-medium text-[#1D1D1F]">Current password</label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#D2D2D7] px-4 py-2.5 text-sm text-[#1D1D1F] focus:border-[#0071E3] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#1D1D1F]">New password</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#D2D2D7] px-4 py-2.5 text-sm text-[#1D1D1F] focus:border-[#0071E3] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1D1D1F]">
                  Confirm new password
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#D2D2D7] px-4 py-2.5 text-sm text-[#1D1D1F] focus:border-[#0071E3] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingPassword}
              className="rounded-full bg-[#1D1D1F] px-6 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#0071E3] disabled:opacity-50"
            >
              {savingPassword ? "Updating..." : "Update Password"}
            </button>
          </form>
        </div>
      </section>

      {/* Account Preferences, Notifications, Language, Privacy */}
      <section className="border-t border-[#D2D2D7] pt-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-4">
            <h2 className="text-lg font-semibold text-[#1D1D1F]">
              Preferences, Language & Privacy
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#6E6E73]">
              Configure display language, currency preference, notifications, and privacy controls.
            </p>
            {prefsNotice && (
              <p className="mt-3 text-xs font-medium text-[#0071E3]">
                {savingPrefs ? "Saving..." : prefsNotice}
              </p>
            )}
            {prefsError && (
              <p role="alert" className="mt-3 text-xs font-medium text-[#1D1D1F]">
                {prefsError}
              </p>
            )}
          </div>

          <div className="space-y-6 md:col-span-8">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#1D1D1F]">Language</label>
                <select
                  value={prefs.language}
                  onChange={(e) =>
                    savePreferences({ ...prefs, language: e.target.value as "en" | "ar" })
                  }
                  className="mt-1.5 w-full rounded-xl border border-[#D2D2D7] bg-white px-4 py-2.5 text-sm text-[#1D1D1F] focus:border-[#0071E3] focus:outline-none"
                >
                  <option value="en">English</option>
                  <option value="ar">العربية (Arabic)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1D1D1F]">
                  Preferred Currency Display
                </label>
                <select
                  value={prefs.currency}
                  onChange={(e) =>
                    savePreferences({
                      ...prefs,
                      currency: e.target.value as UserPreferences["currency"],
                    })
                  }
                  className="mt-1.5 w-full rounded-xl border border-[#D2D2D7] bg-white px-4 py-2.5 text-sm text-[#1D1D1F] focus:border-[#0071E3] focus:outline-none"
                >
                  <option value="INR">INR — Indian Rupee (₹)</option>
                  <option value="QAR">QAR — Qatari Riyal</option>
                  <option value="USD">USD — US Dollar</option>
                  <option value="AED">AED — UAE Dirham</option>
                  <option value="EUR">EUR — Euro</option>
                  <option value="GBP">GBP — British Pound</option>
                </select>
              </div>
            </div>

            <div className="divide-y divide-[#D2D2D7] rounded-xl border border-[#D2D2D7] px-5">
              {[
                {
                  key: "compactView" as const,
                  title: "Compact Catalog Density",
                  desc: "Show tighter spacing when browsing large product lists.",
                },
                {
                  key: "notifyAnnouncements" as const,
                  title: "Product & APK Announcements",
                  desc: "Receive updates about new Valley Rush collections and APK releases.",
                },
                {
                  key: "notifySecurityAlerts" as const,
                  title: "Security Alerts",
                  desc: "Receive important notifications regarding sign-ins and password updates.",
                },
                {
                  key: "saveSearchHistory" as const,
                  title: "Save Recent Search History",
                  desc: "Store your recent searches locally in this browser for faster lookup.",
                },
              ].map((item) => (
                <label
                  key={item.key}
                  className="flex cursor-pointer items-center justify-between gap-4 py-4"
                >
                  <div>
                    <p className="text-sm font-medium text-[#1D1D1F]">{item.title}</p>
                    <p className="text-xs text-[#6E6E73]">{item.desc}</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(prefs[item.key])}
                    onChange={(e) =>
                      savePreferences({ ...prefs, [item.key]: e.target.checked })
                    }
                    className="h-4 w-4 accent-[#0071E3]"
                  />
                </label>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-[#F5F5F7] px-5 py-4">
              <div>
                <p className="text-sm font-medium text-[#1D1D1F]">Account Privacy & Data</p>
                <p className="text-xs text-[#6E6E73]">
                  Download a portable copy of your Valley Rush account settings.
                </p>
              </div>
              <button
                type="button"
                onClick={handleExportAccountData}
                className="rounded-full border border-[#D2D2D7] bg-white px-4 py-2 text-xs font-medium text-[#1D1D1F] hover:border-[#1D1D1F]"
              >
                Export Account Data
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Account Deletion */}
      <section className="border-t border-[#D2D2D7] pt-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-4">
            <h2 className="text-lg font-semibold text-[#1D1D1F]">Delete Account</h2>
            <p className="mt-1 text-xs leading-relaxed text-[#6E6E73]">
              Permanently remove your Valley Rush account, active sessions, and saved preferences.
              This action cannot be undone.
            </p>
          </div>

          <form
            onSubmit={handleDeleteAccount}
            className="space-y-4 rounded-xl border border-[#D2D2D7] bg-[#F5F5F7] p-6 md:col-span-8"
          >
            {deleteError && (
              <p className="rounded-lg bg-white px-4 py-2.5 text-xs text-[#1D1D1F]">
                {deleteError}
              </p>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#1D1D1F]">
                  Confirm your password
                </label>
                <input
                  type="password"
                  required
                  value={deletePassword}
                  onChange={(e) => setDeletePassword(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#D2D2D7] bg-white px-4 py-2.5 text-sm text-[#1D1D1F] focus:border-[#0071E3] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1D1D1F]">
                  Type DELETE to confirm
                </label>
                <input
                  type="text"
                  required
                  value={deleteConfirm}
                  onChange={(e) => setDeleteConfirm(e.target.value)}
                  placeholder="DELETE"
                  className="mt-1.5 w-full rounded-xl border border-[#D2D2D7] bg-white px-4 py-2.5 text-sm text-[#1D1D1F] focus:border-[#0071E3] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={deleting}
              className="rounded-full border border-[#1D1D1F] bg-white px-6 py-2.5 text-xs font-medium text-[#1D1D1F] transition-colors hover:bg-[#1D1D1F] hover:text-white disabled:opacity-50"
            >
              {deleting ? "Deleting..." : "Permanently Delete Account"}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
