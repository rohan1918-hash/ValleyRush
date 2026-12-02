import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { SettingsClient } from "@/components/SettingsClient";

export const metadata: Metadata = {
  title: "Account Settings",
  description: "Manage your Valley Rush profile, password, preferences, and privacy settings.",
};

async function SettingsContent() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?next=/settings");
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <div className="mb-10">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6E6E73]">
          Account
        </p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-[#1D1D1F]">
          Settings
        </h1>
        <p className="mt-2 text-sm text-[#6E6E73]">
          Signed in as <span className="font-medium text-[#1D1D1F]">{user.email}</span>
        </p>
      </div>

      <SettingsClient initialUser={user} />
    </div>
  );
}

export default function SettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="h-10 w-40 rounded bg-[#F5F5F7]" />
        </div>
      }
    >
      <SettingsContent />
    </Suspense>
  );
}
