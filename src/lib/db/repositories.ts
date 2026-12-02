import "server-only";
import crypto from "node:crypto";
import { getDb } from "./driver";
import { cacheInvalidatePrefix, withCache } from "../cache";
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
  UserPreferences,
  UserRecord,
  UserRole,
  UserStatus,
} from "./types";
import { sanitizePlainText, slugify } from "../security";

const DEFAULT_PREFERENCES: UserPreferences = {
  language: "en",
  currency: "INR",
  compactView: false,
  notifyAnnouncements: true,
  notifySecurityAlerts: true,
  saveSearchHistory: true,
  profileVisibility: "private",
};

function parsePreferences(raw: string | null | undefined): UserPreferences {
  if (!raw) return { ...DEFAULT_PREFERENCES };
  try {
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    return { ...DEFAULT_PREFERENCES, ...parsed };
  } catch {
    return { ...DEFAULT_PREFERENCES };
  }
}

function parseSpecs(raw: string | null | undefined): ProductSpec[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function toBool(value: unknown): boolean {
  return value === true || value === 1 || value === "1";
}

interface RawUserRow {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  password_hash: string;
  role: UserRole;
  status: UserStatus;
  email_verified: number | boolean;
  preferences_json: string;
  created_at: string;
  updated_at: string;
}

function mapUserRow(row: RawUserRow): UserRecord {
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone ?? "",
    passwordHash: row.password_hash,
    role: row.role,
    status: row.status,
    emailVerified: toBool(row.email_verified),
    preferences: parsePreferences(row.preferences_json),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function stripPasswordHash(user: UserRecord): PublicUser {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { passwordHash, ...rest } = user;
  return rest;
}

interface RawCategoryRow {
  id: string;
  name: string;
  slug: string;
  description: string;
  image_url: string;
  sort_order: number;
  product_count?: number | string;
  created_at: string;
  updated_at: string;
}

function mapCategoryRow(row: RawCategoryRow): Category {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    imageUrl: row.image_url,
    sortOrder: Number(row.sort_order ?? 0),
    productCount: row.product_count !== undefined ? Number(row.product_count) : undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

interface RawProductRow {
  id: string;
  name: string;
  slug: string;
  category_id: string;
  category_name?: string;
  category_slug?: string;
  short_description: string;
  description: string;
  price: number | null;
  currency: string;
  show_price: number | boolean;
  availability: AvailabilityStatus;
  featured: number | boolean;
  image_url: string;
  specs_json: string;
  created_at: string;
  updated_at: string;
}

function mapProductRow(row: RawProductRow): Product {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    categoryId: row.category_id,
    categoryName: row.category_name,
    categorySlug: row.category_slug,
    shortDescription: row.short_description,
    description: row.description,
    price: row.price !== null && row.price !== undefined ? Number(row.price) : null,
    currency: row.currency ?? "QAR",
    showPrice: toBool(row.show_price),
    availability: row.availability,
    featured: toBool(row.featured),
    imageUrl: row.image_url,
    specs: parseSpecs(row.specs_json),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

interface RawSiteSettingsRow {
  id: string;
  hero_title: string;
  hero_subtitle: string;
  brand_intro_title: string;
  brand_intro_body: string;
  ordering_announcement: string;
  apk_url: string;
  apk_version: string;
  apk_notes: string;
  support_phone: string;
  support_email: string;
  support_hours: string;
  banner_text: string;
  banner_enabled: number | boolean;
  updated_at: string;
}

function mapSiteSettingsRow(row: RawSiteSettingsRow): SiteSettings {
  return {
    id: row.id,
    heroTitle: row.hero_title,
    heroSubtitle: row.hero_subtitle,
    brandIntroTitle: row.brand_intro_title,
    brandIntroBody: row.brand_intro_body,
    orderingAnnouncement: row.ordering_announcement,
    apkUrl: row.apk_url ?? "",
    apkVersion: row.apk_version ?? "",
    apkNotes: row.apk_notes ?? "",
    supportPhone: row.support_phone,
    supportEmail: row.support_email,
    supportHours: row.support_hours,
    bannerText: row.banner_text ?? "",
    bannerEnabled: toBool(row.banner_enabled),
    updatedAt: row.updated_at,
  };
}

/* ========================= USERS & AUTH ========================= */

export async function findUserByEmail(email: string): Promise<UserRecord | null> {
  const db = await getDb();
  const row = await db.queryOne<RawUserRow>(
    "SELECT * FROM users WHERE LOWER(email) = LOWER($1)",
    [email.trim()]
  );
  return row ? mapUserRow(row) : null;
}

export async function findUserById(id: string): Promise<UserRecord | null> {
  const db = await getDb();
  const row = await db.queryOne<RawUserRow>("SELECT * FROM users WHERE id = $1", [id]);
  return row ? mapUserRow(row) : null;
}

export async function createUser(input: {
  fullName: string;
  email: string;
  passwordHash: string;
  role?: UserRole;
}): Promise<PublicUser> {
  const db = await getDb();
  const now = new Date().toISOString();
  const id = crypto.randomUUID();
  const cleanName = sanitizePlainText(input.fullName);
  const cleanEmail = input.email.trim().toLowerCase();
  const prefs = JSON.stringify(DEFAULT_PREFERENCES);

  await db.execute(
    `INSERT INTO users (id, full_name, email, phone, password_hash, role, status, email_verified, preferences_json, created_at, updated_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
    [id, cleanName, cleanEmail, "", input.passwordHash, input.role ?? "user", "active", 0, prefs, now, now]
  );

  const created = await findUserById(id);
  if (!created) throw new Error("Failed to load created user.");
  return stripPasswordHash(created);
}

export async function updateUserProfile(
  userId: string,
  input: { fullName: string; email: string; phone: string }
): Promise<PublicUser | null> {
  const db = await getDb();
  const now = new Date().toISOString();
  await db.execute(
    `UPDATE users SET
      full_name = $1,
      email_verified = CASE WHEN LOWER(email) <> LOWER($2) THEN 0 ELSE email_verified END,
      email = $2, phone = $3, updated_at = $4
     WHERE id = $5`,
    [
      sanitizePlainText(input.fullName),
      input.email.trim().toLowerCase(),
      sanitizePlainText(input.phone),
      now,
      userId,
    ]
  );
  const updated = await findUserById(userId);
  return updated ? stripPasswordHash(updated) : null;
}

export async function updateUserPassword(userId: string, passwordHash: string): Promise<void> {
  const db = await getDb();
  const now = new Date().toISOString();
  await db.execute(`UPDATE users SET password_hash = $1, updated_at = $2 WHERE id = $3`, [
    passwordHash,
    now,
    userId,
  ]);
}

export async function updateUserPreferences(
  userId: string,
  patch: Partial<UserPreferences>
): Promise<PublicUser | null> {
  const existing = await findUserById(userId);
  if (!existing) return null;

  const merged: UserPreferences = { ...existing.preferences, ...patch };
  const db = await getDb();
  const now = new Date().toISOString();
  await db.execute(`UPDATE users SET preferences_json = $1, updated_at = $2 WHERE id = $3`, [
    JSON.stringify(merged),
    now,
    userId,
  ]);

  const updated = await findUserById(userId);
  return updated ? stripPasswordHash(updated) : null;
}

export async function deleteUserById(userId: string): Promise<void> {
  const db = await getDb();
  await db.execute(`DELETE FROM users WHERE id = $1`, [userId]);
}

export async function listUsersForAdmin(): Promise<PublicUser[]> {
  const db = await getDb();
  const rows = await db.query<RawUserRow>(`SELECT * FROM users ORDER BY created_at DESC`);
  return rows.map((r) => stripPasswordHash(mapUserRow(r)));
}

export async function updateUserAdminFields(
  userId: string,
  patch: { status?: UserStatus; role?: UserRole }
): Promise<PublicUser | null> {
  const existing = await findUserById(userId);
  if (!existing) return null;
  const db = await getDb();
  const now = new Date().toISOString();
  await db.execute(
    `UPDATE users SET status = $1, role = $2, updated_at = $3 WHERE id = $4`,
    [patch.status ?? existing.status, patch.role ?? existing.role, now, userId]
  );
  if (patch.status === "suspended") {
    await db.execute(`DELETE FROM sessions WHERE user_id = $1`, [userId]);
  }
  const updated = await findUserById(userId);
  return updated ? stripPasswordHash(updated) : null;
}

/* ========================= SESSIONS & TOKENS ========================= */

export async function insertSession(
  userId: string,
  tokenHash: string,
  expiresAtIso: string
): Promise<void> {
  const db = await getDb();
  const now = new Date().toISOString();
  await db.execute(
    `INSERT INTO sessions (id, user_id, token_hash, expires_at, created_at) VALUES ($1,$2,$3,$4,$5)`,
    [crypto.randomUUID(), userId, tokenHash, expiresAtIso, now]
  );
}

export async function findUserBySessionTokenHash(tokenHash: string): Promise<PublicUser | null> {
  const db = await getDb();
  const now = new Date().toISOString();
  const row = await db.queryOne<RawUserRow>(
    `SELECT u.* FROM sessions s
     INNER JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = $1 AND s.expires_at > $2 AND u.status = 'active'`,
    [tokenHash, now]
  );
  return row ? stripPasswordHash(mapUserRow(row)) : null;
}

export async function deleteSessionByTokenHash(tokenHash: string): Promise<void> {
  const db = await getDb();
  await db.execute(`DELETE FROM sessions WHERE token_hash = $1`, [tokenHash]);
}

export async function deleteAllSessionsForUser(userId: string): Promise<void> {
  const db = await getDb();
  await db.execute(`DELETE FROM sessions WHERE user_id = $1`, [userId]);
}

export async function createEmailVerificationToken(
  userId: string,
  tokenHash: string,
  expiresAtIso: string
): Promise<void> {
  const db = await getDb();
  const now = new Date().toISOString();
  await db.execute(`DELETE FROM email_verifications WHERE user_id = $1`, [userId]);
  await db.execute(
    `INSERT INTO email_verifications (id, user_id, token_hash, expires_at, created_at) VALUES ($1,$2,$3,$4,$5)`,
    [crypto.randomUUID(), userId, tokenHash, expiresAtIso, now]
  );
}

export async function verifyEmailWithTokenHash(tokenHash: string): Promise<boolean> {
  const db = await getDb();
  const now = new Date().toISOString();
  const row = await db.queryOne<{ id: string; user_id: string }>(
    `SELECT id, user_id FROM email_verifications WHERE token_hash = $1 AND expires_at > $2`,
    [tokenHash, now]
  );
  if (!row) return false;
  await db.execute(`UPDATE users SET email_verified = 1, updated_at = $1 WHERE id = $2`, [
    now,
    row.user_id,
  ]);
  await db.execute(`DELETE FROM email_verifications WHERE user_id = $1`, [row.user_id]);
  return true;
}

export async function createPasswordResetToken(
  userId: string,
  tokenHash: string,
  expiresAtIso: string
): Promise<void> {
  const db = await getDb();
  const now = new Date().toISOString();
  await db.execute(
    `INSERT INTO password_resets (id, user_id, token_hash, expires_at, used_at, created_at) VALUES ($1,$2,$3,$4,$5,$6)`,
    [crypto.randomUUID(), userId, tokenHash, expiresAtIso, null, now]
  );
}

export async function consumePasswordResetToken(
  tokenHash: string,
  newPasswordHash: string
): Promise<string | null> {
  const db = await getDb();
  const now = new Date().toISOString();
  const row = await db.queryOne<{ id: string; user_id: string }>(
    `SELECT id, user_id FROM password_resets WHERE token_hash = $1 AND expires_at > $2 AND used_at IS NULL`,
    [tokenHash, now]
  );
  if (!row) return null;

  await db.execute(`UPDATE password_resets SET used_at = $1 WHERE id = $2`, [now, row.id]);
  await db.execute(`UPDATE users SET password_hash = $1, updated_at = $2 WHERE id = $3`, [
    newPasswordHash,
    now,
    row.user_id,
  ]);
  await db.execute(`DELETE FROM sessions WHERE user_id = $1`, [row.user_id]);
  return row.user_id;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasMore: boolean;
}

function buildPaginationMeta(page: number, limit: number, total: number): PaginationMeta {
  const safeLimit = Math.max(1, limit);
  const totalPages = Math.max(1, Math.ceil(total / safeLimit));
  return {
    page,
    limit: safeLimit,
    total,
    totalPages,
    hasMore: page < totalPages,
  };
}

/** Resolve a unique slug in a single batch query to avoid N+1 collision loops. */
async function resolveUniqueSlug(
  table: "categories" | "products",
  base: string,
  fallbackPrefix: string,
  excludeId?: string
): Promise<string> {
  const db = await getDb();
  const clean = slugify(base) || `${fallbackPrefix}-${Date.now()}`;
  const rows = await db.query<{ slug: string }>(
    excludeId
      ? `SELECT slug FROM ${table} WHERE (slug = $1 OR slug LIKE $2) AND id != $3`
      : `SELECT slug FROM ${table} WHERE slug = $1 OR slug LIKE $2`,
    excludeId ? [clean, `${clean}-%`, excludeId] : [clean, `${clean}-%`]
  );
  const used = new Set(rows.map((r) => r.slug));
  if (!used.has(clean)) return clean;

  let counter = 2;
  while (used.has(`${clean}-${counter}`)) {
    counter += 1;
  }
  return `${clean}-${counter}`;
}

/* ========================= CATEGORIES ========================= */

export async function listCategories(): Promise<Category[]> {
  return withCache("vr:categories", "all", 60, async () => {
    const db = await getDb();
    const rows = await db.query<RawCategoryRow>(
      `SELECT c.*, COUNT(p.id) AS product_count
       FROM categories c
       LEFT JOIN products p ON p.category_id = c.id
       GROUP BY c.id
       ORDER BY c.sort_order ASC, c.name ASC`
    );
    return rows.map(mapCategoryRow);
  });
}

export async function listCategoriesPaginated(
  page = 1,
  limit = 24
): Promise<{ categories: Category[]; pagination: PaginationMeta }> {
  const all = await listCategories();
  const safeLimit = Math.min(Math.max(1, limit), 100);
  const safePage = Math.max(1, page);
  const start = (safePage - 1) * safeLimit;
  return {
    categories: all.slice(start, start + safeLimit),
    pagination: buildPaginationMeta(safePage, safeLimit, all.length),
  };
}

export async function findCategoryBySlug(slug: string): Promise<Category | null> {
  return withCache("vr:categories", `slug:${slug}`, 60, async () => {
    const db = await getDb();
    const row = await db.queryOne<RawCategoryRow>(
      `SELECT c.*, COUNT(p.id) AS product_count
       FROM categories c
       LEFT JOIN products p ON p.category_id = c.id
       WHERE c.slug = $1
       GROUP BY c.id`,
      [slug]
    );
    return row ? mapCategoryRow(row) : null;
  });
}

export async function findCategoryById(id: string): Promise<Category | null> {
  const db = await getDb();
  const row = await db.queryOne<RawCategoryRow>(`SELECT * FROM categories WHERE id = $1`, [id]);
  return row ? mapCategoryRow(row) : null;
}

export async function createCategory(input: {
  name: string;
  slug?: string;
  description: string;
  imageUrl: string;
  sortOrder: number;
}): Promise<Category> {
  const db = await getDb();
  const now = new Date().toISOString();
  const id = `cat-${crypto.randomUUID().slice(0, 8)}`;
  const finalSlug = await resolveUniqueSlug("categories", input.slug || input.name, "category");

  await db.execute(
    `INSERT INTO categories (id, name, slug, description, image_url, sort_order, created_at, updated_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
    [
      id,
      sanitizePlainText(input.name),
      finalSlug,
      sanitizePlainText(input.description),
      input.imageUrl.trim(),
      input.sortOrder,
      now,
      now,
    ]
  );
  await cacheInvalidatePrefix("vr:categories");
  const created = await findCategoryBySlug(finalSlug);
  if (!created) throw new Error("Failed to create category.");
  return created;
}

export async function updateCategory(
  id: string,
  input: {
    name: string;
    slug?: string;
    description: string;
    imageUrl: string;
    sortOrder: number;
  }
): Promise<Category | null> {
  const existing = await findCategoryById(id);
  if (!existing) return null;
  const db = await getDb();
  const now = new Date().toISOString();
  const finalSlug = await resolveUniqueSlug("categories", input.slug || input.name, "category", id);

  await db.execute(
    `UPDATE categories SET name = $1, slug = $2, description = $3, image_url = $4, sort_order = $5, updated_at = $6
     WHERE id = $7`,
    [
      sanitizePlainText(input.name),
      finalSlug,
      sanitizePlainText(input.description),
      input.imageUrl.trim(),
      input.sortOrder,
      now,
      id,
    ]
  );
  await Promise.all([
    cacheInvalidatePrefix("vr:categories"),
    cacheInvalidatePrefix("vr:products"),
  ]);
  return findCategoryBySlug(finalSlug);
}

export async function deleteCategory(id: string): Promise<boolean> {
  const existing = await findCategoryById(id);
  if (!existing) return false;
  const db = await getDb();
  await db.execute(`DELETE FROM categories WHERE id = $1`, [id]);
  await Promise.all([
    cacheInvalidatePrefix("vr:categories"),
    cacheInvalidatePrefix("vr:products"),
  ]);
  return true;
}

/* ========================= PRODUCTS ========================= */

export interface ProductFilterOptions {
  categorySlug?: string;
  availability?: string;
  featuredOnly?: boolean;
  query?: string;
  sort?: "featured" | "newest" | "price_asc" | "price_desc" | "name_asc";
  limit?: number;
  offset?: number;
}

function buildProductWhere(filters: ProductFilterOptions) {
  const conditions: string[] = [];
  const params: (string | number | boolean | null)[] = [];
  let idx = 1;

  if (filters.categorySlug) {
    conditions.push(`c.slug = $${idx++}`);
    params.push(filters.categorySlug.trim());
  }
  if (filters.availability && filters.availability !== "all") {
    conditions.push(`p.availability = $${idx++}`);
    params.push(filters.availability.trim());
  }
  if (filters.featuredOnly) {
    conditions.push(`p.featured = 1`);
  }
  if (filters.query && filters.query.trim().length > 0) {
    const pattern = `%${filters.query.trim().toLowerCase()}%`;
    conditions.push(
      `(LOWER(p.name) LIKE $${idx} OR LOWER(p.short_description) LIKE $${idx} OR LOWER(p.description) LIKE $${idx} OR LOWER(c.name) LIKE $${idx})`
    );
    params.push(pattern);
    idx += 1;
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  let orderBy = "ORDER BY p.featured DESC, p.created_at DESC";
  if (filters.sort === "newest") orderBy = "ORDER BY p.created_at DESC";
  if (filters.sort === "price_asc") orderBy = "ORDER BY COALESCE(p.price, 9999999) ASC";
  if (filters.sort === "price_desc") orderBy = "ORDER BY COALESCE(p.price, -1) DESC";
  if (filters.sort === "name_asc") orderBy = "ORDER BY p.name ASC";

  return { whereClause, orderBy, params, nextIdx: idx };
}

export async function listProducts(filters: ProductFilterOptions = {}): Promise<Product[]> {
  const cacheKey = JSON.stringify(filters);
  return withCache("vr:products", `list:${cacheKey}`, 45, async () => {
    const db = await getDb();
    const { whereClause, orderBy, params, nextIdx } = buildProductWhere(filters);
    let limitClause = "";
    const queryParams = [...params];

    if (filters.limit !== undefined) {
      const safeLimit = Math.min(Math.max(1, filters.limit), 100);
      const safeOffset = Math.max(0, filters.offset ?? 0);
      limitClause = `LIMIT $${nextIdx} OFFSET $${nextIdx + 1}`;
      queryParams.push(safeLimit, safeOffset);
    }

    const rows = await db.query<RawProductRow>(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p
       INNER JOIN categories c ON c.id = p.category_id
       ${whereClause}
       ${orderBy}
       ${limitClause}`,
      queryParams
    );

    return rows.map(mapProductRow);
  });
}

export async function listProductsPaginated(
  filters: Omit<ProductFilterOptions, "limit" | "offset"> & { page?: number; limit?: number } = {}
): Promise<{ products: Product[]; pagination: PaginationMeta }> {
  const safeLimit = Math.min(Math.max(1, filters.limit ?? 24), 100);
  const safePage = Math.max(1, filters.page ?? 1);
  const offset = (safePage - 1) * safeLimit;
  const cacheKey = JSON.stringify({ ...filters, safePage, safeLimit });

  return withCache("vr:products", `paged:${cacheKey}`, 45, async () => {
    const db = await getDb();
    const { whereClause, orderBy, params, nextIdx } = buildProductWhere(filters);

    const [countRow, rows] = await Promise.all([
      db.queryOne<{ total: number | string }>(
        `SELECT COUNT(*) AS total
         FROM products p
         INNER JOIN categories c ON c.id = p.category_id
         ${whereClause}`,
        params
      ),
      db.query<RawProductRow>(
        `SELECT p.*, c.name AS category_name, c.slug AS category_slug
         FROM products p
         INNER JOIN categories c ON c.id = p.category_id
         ${whereClause}
         ${orderBy}
         LIMIT $${nextIdx} OFFSET $${nextIdx + 1}`,
        [...params, safeLimit, offset]
      ),
    ]);

    const total = Number(countRow?.total ?? 0);
    return {
      products: rows.map(mapProductRow),
      pagination: buildPaginationMeta(safePage, safeLimit, total),
    };
  });
}

export async function findProductBySlug(slug: string): Promise<Product | null> {
  return withCache("vr:products", `slug:${slug}`, 45, async () => {
    const db = await getDb();
    const row = await db.queryOne<RawProductRow>(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p
       INNER JOIN categories c ON c.id = p.category_id
       WHERE p.slug = $1`,
      [slug]
    );
    return row ? mapProductRow(row) : null;
  });
}

export async function findProductById(id: string): Promise<Product | null> {
  const db = await getDb();
  const row = await db.queryOne<RawProductRow>(
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug
     FROM products p
     INNER JOIN categories c ON c.id = p.category_id
     WHERE p.id = $1`,
    [id]
  );
  return row ? mapProductRow(row) : null;
}

export async function createProduct(input: {
  name: string;
  slug?: string;
  categoryId: string;
  shortDescription: string;
  description: string;
  price?: number | null;
  currency: string;
  showPrice: boolean;
  availability: AvailabilityStatus;
  featured: boolean;
  imageUrl: string;
  specs: ProductSpec[];
}): Promise<Product> {
  const db = await getDb();
  const now = new Date().toISOString();
  const id = `prod-${crypto.randomUUID().slice(0, 8)}`;
  const finalSlug = await resolveUniqueSlug("products", input.slug || input.name, "product");

  await db.execute(
    `INSERT INTO products (
      id, name, slug, category_id, short_description, description,
      price, currency, show_price, availability, featured, image_url, specs_json, created_at, updated_at
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)`,
    [
      id,
      sanitizePlainText(input.name),
      finalSlug,
      input.categoryId,
      sanitizePlainText(input.shortDescription),
      sanitizePlainText(input.description),
      input.price ?? null,
      input.currency,
      input.showPrice ? 1 : 0,
      input.availability,
      input.featured ? 1 : 0,
      input.imageUrl.trim(),
      JSON.stringify(
        (input.specs ?? []).map((s) => ({
          label: sanitizePlainText(s.label),
          value: sanitizePlainText(s.value),
        }))
      ),
      now,
      now,
    ]
  );

  await Promise.all([
    cacheInvalidatePrefix("vr:products"),
    cacheInvalidatePrefix("vr:categories"),
  ]);
  const created = await findProductById(id);
  if (!created) throw new Error("Failed to create product.");
  return created;
}

export async function updateProduct(
  id: string,
  input: {
    name: string;
    slug?: string;
    categoryId: string;
    shortDescription: string;
    description: string;
    price?: number | null;
    currency: string;
    showPrice: boolean;
    availability: AvailabilityStatus;
    featured: boolean;
    imageUrl: string;
    specs: ProductSpec[];
  }
): Promise<Product | null> {
  const existing = await findProductById(id);
  if (!existing) return null;
  const db = await getDb();
  const now = new Date().toISOString();
  const finalSlug = await resolveUniqueSlug("products", input.slug || input.name, "product", id);

  await db.execute(
    `UPDATE products SET
      name = $1, slug = $2, category_id = $3, short_description = $4, description = $5,
      price = $6, currency = $7, show_price = $8, availability = $9, featured = $10,
      image_url = $11, specs_json = $12, updated_at = $13
     WHERE id = $14`,
    [
      sanitizePlainText(input.name),
      finalSlug,
      input.categoryId,
      sanitizePlainText(input.shortDescription),
      sanitizePlainText(input.description),
      input.price ?? null,
      input.currency,
      input.showPrice ? 1 : 0,
      input.availability,
      input.featured ? 1 : 0,
      input.imageUrl.trim(),
      JSON.stringify(
        (input.specs ?? []).map((s) => ({
          label: sanitizePlainText(s.label),
          value: sanitizePlainText(s.value),
        }))
      ),
      now,
      id,
    ]
  );

  await Promise.all([
    cacheInvalidatePrefix("vr:products"),
    cacheInvalidatePrefix("vr:categories"),
  ]);
  return findProductById(id);
}

export async function deleteProduct(id: string): Promise<boolean> {
  const existing = await findProductById(id);
  if (!existing) return false;
  const db = await getDb();
  await db.execute(`DELETE FROM products WHERE id = $1`, [id]);
  await Promise.all([
    cacheInvalidatePrefix("vr:products"),
    cacheInvalidatePrefix("vr:categories"),
  ]);
  return true;
}

/* ========================= SEARCH ========================= */

export async function searchCatalogPaginated(
  query: string,
  page = 1,
  limit = 20
): Promise<{
  products: Product[];
  categories: Category[];
  suggestions: string[];
  pagination: PaginationMeta;
}> {
  const clean = query.trim();
  const safeLimit = Math.min(Math.max(1, limit), 50);
  const safePage = Math.max(1, page);
  if (!clean) {
    return {
      products: [],
      categories: [],
      suggestions: [],
      pagination: buildPaginationMeta(safePage, safeLimit, 0),
    };
  }

  return withCache("vr:products", `search:${clean.toLowerCase()}:${safePage}:${safeLimit}`, 30, async () => {
    const db = await getDb();
    const pattern = `%${clean.toLowerCase()}%`;
    const offset = (safePage - 1) * safeLimit;

    const [countRow, productRows, categoryRows] = await Promise.all([
      db.queryOne<{ total: number | string }>(
        `SELECT COUNT(*) AS total
         FROM products p
         INNER JOIN categories c ON c.id = p.category_id
         WHERE LOWER(p.name) LIKE $1
            OR LOWER(p.short_description) LIKE $1
            OR LOWER(p.description) LIKE $1
            OR LOWER(p.specs_json) LIKE $1
            OR LOWER(c.name) LIKE $1`,
        [pattern]
      ),
      db.query<RawProductRow>(
        `SELECT p.*, c.name AS category_name, c.slug AS category_slug
         FROM products p
         INNER JOIN categories c ON c.id = p.category_id
         WHERE LOWER(p.name) LIKE $1
            OR LOWER(p.short_description) LIKE $1
            OR LOWER(p.description) LIKE $1
            OR LOWER(p.specs_json) LIKE $1
            OR LOWER(c.name) LIKE $1
         ORDER BY
           CASE WHEN LOWER(p.name) LIKE $2 THEN 0 ELSE 1 END,
           p.featured DESC,
           p.name ASC
         LIMIT $3 OFFSET $4`,
        [pattern, `${clean.toLowerCase()}%`, safeLimit, offset]
      ),
      db.query<RawCategoryRow>(
        `SELECT c.*, COUNT(p.id) AS product_count
         FROM categories c
         LEFT JOIN products p ON p.category_id = c.id
         WHERE LOWER(c.name) LIKE $1 OR LOWER(c.description) LIKE $1
         GROUP BY c.id
         ORDER BY c.sort_order ASC
         LIMIT $2`,
        [pattern, safeLimit]
      ),
    ]);

    const products = productRows.map(mapProductRow);
    const categories = categoryRows.map(mapCategoryRow);
    const total = Number(countRow?.total ?? 0);

    const suggestionsSet = new Set<string>();
    for (const c of categories) suggestionsSet.add(c.name);
    for (const p of products) suggestionsSet.add(p.name);

    return {
      products,
      categories,
      suggestions: Array.from(suggestionsSet).slice(0, 6),
      pagination: buildPaginationMeta(safePage, safeLimit, total),
    };
  });
}

export async function searchCatalog(query: string): Promise<{
  products: Product[];
  categories: Category[];
  suggestions: string[];
}> {
  const { products, categories, suggestions } = await searchCatalogPaginated(query, 1, 24);
  return { products, categories, suggestions };
}

/* ========================= SITE SETTINGS ========================= */

export async function getSiteSettings(): Promise<SiteSettings> {
  return withCache("vr:settings", "default", 60, async () => {
    const db = await getDb();
    let row = await db.queryOne<RawSiteSettingsRow>(
      `SELECT * FROM site_settings WHERE id = $1`,
      ["default"]
    );
    if (!row) {
      const { seedDatabaseIfEmpty } = await import("./seed");
      await seedDatabaseIfEmpty(db);
      row = await db.queryOne<RawSiteSettingsRow>(
        `SELECT * FROM site_settings WHERE id = $1`,
        ["default"]
      );
    }
    if (!row) {
      throw new Error("Site settings not initialized.");
    }
    return mapSiteSettingsRow(row);
  });
}

export async function updateSiteSettings(
  input: Omit<SiteSettings, "id" | "updatedAt">
): Promise<SiteSettings> {
  const db = await getDb();
  const now = new Date().toISOString();
  await db.execute(
    `UPDATE site_settings SET
      hero_title = $1,
      hero_subtitle = $2,
      brand_intro_title = $3,
      brand_intro_body = $4,
      ordering_announcement = $5,
      apk_url = $6,
      apk_version = $7,
      apk_notes = $8,
      support_phone = $9,
      support_email = $10,
      support_hours = $11,
      banner_text = $12,
      banner_enabled = $13,
      updated_at = $14
     WHERE id = $15`,
    [
      sanitizePlainText(input.heroTitle),
      sanitizePlainText(input.heroSubtitle),
      sanitizePlainText(input.brandIntroTitle),
      sanitizePlainText(input.brandIntroBody),
      sanitizePlainText(input.orderingAnnouncement),
      input.apkUrl.trim(),
      sanitizePlainText(input.apkVersion),
      sanitizePlainText(input.apkNotes),
      sanitizePlainText(input.supportPhone),
      input.supportEmail.trim(),
      sanitizePlainText(input.supportHours),
      sanitizePlainText(input.bannerText),
      input.bannerEnabled ? 1 : 0,
      now,
      "default",
    ]
  );
  await cacheInvalidatePrefix("vr:settings");
  return getSiteSettings();
}

/* ========================= CONTACT MESSAGES ========================= */

interface RawContactRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: ContactStatus;
  admin_notes: string;
  created_at: string;
  updated_at: string;
}

function mapContactRow(row: RawContactRow): ContactMessage {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    subject: row.subject,
    message: row.message,
    status: row.status,
    adminNotes: row.admin_notes ?? "",
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function createContactMessage(input: {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}): Promise<ContactMessage> {
  const db = await getDb();
  const now = new Date().toISOString();
  const id = crypto.randomUUID();
  await db.execute(
    `INSERT INTO contact_messages (id, name, email, phone, subject, message, status, admin_notes, created_at, updated_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
    [
      id,
      sanitizePlainText(input.name),
      input.email.trim().toLowerCase(),
      sanitizePlainText(input.phone),
      sanitizePlainText(input.subject),
      sanitizePlainText(input.message),
      "new",
      "",
      now,
      now,
    ]
  );
  const row = await db.queryOne<RawContactRow>(`SELECT * FROM contact_messages WHERE id = $1`, [id]);
  if (!row) throw new Error("Failed to save contact message.");
  return mapContactRow(row);
}

export async function listContactMessages(): Promise<ContactMessage[]> {
  const db = await getDb();
  const rows = await db.query<RawContactRow>(
    `SELECT * FROM contact_messages ORDER BY created_at DESC`
  );
  return rows.map(mapContactRow);
}

export async function updateContactMessage(
  id: string,
  input: { status: ContactStatus; adminNotes: string }
): Promise<ContactMessage | null> {
  const db = await getDb();
  const now = new Date().toISOString();
  await db.execute(
    `UPDATE contact_messages SET status = $1, admin_notes = $2, updated_at = $3 WHERE id = $4`,
    [input.status, sanitizePlainText(input.adminNotes), now, id]
  );
  const row = await db.queryOne<RawContactRow>(`SELECT * FROM contact_messages WHERE id = $1`, [id]);
  return row ? mapContactRow(row) : null;
}

/* ========================= AUDIT LOGS ========================= */

interface RawAuditRow {
  id: string;
  actor_user_id: string | null;
  actor_email: string;
  action: string;
  entity_type: string;
  entity_id: string | null;
  details: string;
  created_at: string;
}

export async function recordAuditLog(input: {
  actorUserId: string | null;
  actorEmail: string;
  action: string;
  entityType: string;
  entityId?: string | null;
  details?: string;
}): Promise<void> {
  const db = await getDb();
  const now = new Date().toISOString();
  await db.execute(
    `INSERT INTO audit_logs (id, actor_user_id, actor_email, action, entity_type, entity_id, details, created_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
    [
      crypto.randomUUID(),
      input.actorUserId,
      input.actorEmail,
      input.action,
      input.entityType,
      input.entityId ?? null,
      sanitizePlainText(input.details ?? ""),
      now,
    ]
  );
}

export async function listAuditLogs(limit = 100): Promise<AuditLog[]> {
  const db = await getDb();
  const rows = await db.query<RawAuditRow>(
    `SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT $1`,
    [limit]
  );
  return rows.map((r) => ({
    id: r.id,
    actorUserId: r.actor_user_id,
    actorEmail: r.actor_email,
    action: r.action,
    entityType: r.entity_type,
    entityId: r.entity_id,
    details: r.details,
    createdAt: r.created_at,
  }));
}
