export type UserRole = "user" | "admin";
export type UserStatus = "active" | "suspended";
export type AvailabilityStatus = "in_stock" | "limited" | "out_of_stock" | "coming_soon";
export type ContactStatus = "new" | "in_progress" | "resolved";

export interface UserPreferences {
  language: "en" | "ar";
  currency: "INR" | "QAR" | "USD" | "EUR" | "GBP" | "AED";
  compactView: boolean;
  notifyAnnouncements: boolean;
  notifySecurityAlerts: boolean;
  saveSearchHistory: boolean;
  profileVisibility: "private" | "standard";
}

export interface PublicUser {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: UserRole;
  status: UserStatus;
  emailVerified: boolean;
  preferences: UserPreferences;
  createdAt: string;
  updatedAt: string;
}

export interface UserRecord extends PublicUser {
  passwordHash: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  sortOrder: number;
  productCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  categoryId: string;
  categoryName?: string;
  categorySlug?: string;
  shortDescription: string;
  description: string;
  price: number | null;
  currency: string;
  showPrice: boolean;
  availability: AvailabilityStatus;
  featured: boolean;
  imageUrl: string;
  specs: ProductSpec[];
  createdAt: string;
  updatedAt: string;
}

export interface SiteSettings {
  id: string;
  heroTitle: string;
  heroSubtitle: string;
  brandIntroTitle: string;
  brandIntroBody: string;
  orderingAnnouncement: string;
  apkUrl: string;
  apkVersion: string;
  apkNotes: string;
  supportPhone: string;
  supportEmail: string;
  supportHours: string;
  bannerText: string;
  bannerEnabled: boolean;
  updatedAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: ContactStatus;
  adminNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLog {
  id: string;
  actorUserId: string | null;
  actorEmail: string;
  action: string;
  entityType: string;
  entityId: string | null;
  details: string;
  createdAt: string;
}
