import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  getSiteSettings,
  listAuditLogs,
  listCategories,
  listContactMessages,
  listProducts,
  listUsersForAdmin,
} from "@/lib/db/repositories";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  description: "Valley Rush product, category, APK, user, and support management console.",
  robots: { index: false, follow: false },
};

async function AdminContent() {
  await connection();
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?next=/admin");
  }

  if (user.role !== "admin") {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6E6E73]">
          403 Forbidden
        </p>
        <h1 className="mt-2 text-3xl font-semibold text-[#1D1D1F]">
          Administrator Access Required
        </h1>
        <p className="mt-3 text-sm text-[#6E6E73]">
          Your account ({user.email}) does not have administrator privileges.
        </p>
        <Link
          href="/"
          className="mt-7 inline-block rounded-full bg-[#0071E3] px-7 py-2.5 text-sm font-medium text-white"
        >
          Return Home
        </Link>
      </div>
    );
  }

  const [products, categories, settings, users, messages, auditLogs] = await Promise.all([
    listProducts(),
    listCategories(),
    getSiteSettings(),
    listUsersForAdmin(),
    listContactMessages(),
    listAuditLogs(80),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#635BFF]">
            Administration
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#1D1D1F] sm:text-4xl">
            Valley Rush Console
          </h1>
        </div>
        <p className="text-xs text-[#6E6E73]">
          Signed in as <span className="font-medium text-[#1D1D1F]">{user.email}</span>
        </p>
      </div>

      <AdminDashboardClient
        currentAdminId={user.id}
        initialProducts={products}
        initialCategories={categories}
        initialSettings={settings}
        initialUsers={users}
        initialMessages={messages}
        initialLogs={auditLogs}
      />
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-20 text-sm text-[#6E6E73]">
          Loading administration console...
        </div>
      }
    >
      <AdminContent />
    </Suspense>
  );
}
