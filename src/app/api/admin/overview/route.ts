import { NextResponse } from "next/server";
import { jsonError } from "@/lib/api-utils";
import { requireAdminUser } from "@/lib/auth";
import {
  getSiteSettings,
  listAuditLogs,
  listCategories,
  listContactMessages,
  listProducts,
  listUsersForAdmin,
} from "@/lib/db/repositories";

export async function GET(request: Request) {
  const admin = await requireAdminUser();
  if (!admin) return jsonError("Administrator access required.", 403);

  const { searchParams } = new URL(request.url);
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const limit = Math.min(200, Math.max(1, Number(searchParams.get("limit")) || 80));
  const offset = (page - 1) * limit;

  const [products, categories, settings, allUsers, allMessages, auditLogs] = await Promise.all([
    listProducts({ limit, offset }),
    listCategories(),
    getSiteSettings(),
    listUsersForAdmin(),
    listContactMessages(),
    listAuditLogs(limit),
  ]);

  return NextResponse.json({
    products,
    categories,
    settings,
    users: allUsers.slice(offset, offset + limit),
    messages: allMessages.slice(offset, offset + limit),
    auditLogs,
    pagination: { page, limit },
  });
}
