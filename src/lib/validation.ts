import { z } from "zod";
import { isSafeUrlOrPath } from "./security";

const safeOptionalUrl = z
  .string()
  .trim()
  .max(500, "URL is too long.")
  .refine((val) => isSafeUrlOrPath(val, true), {
    message: "Please provide a valid http(s) URL or relative path.",
  });

const safeApkUrl = z
  .string()
  .trim()
  .max(500, "URL is too long.")
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const u = new URL(val);
        return u.protocol === "https:" || u.protocol === "http:";
      } catch {
        return false;
      }
    },
    { message: "APK link must be a valid https:// or http:// URL." }
  );

export const signupSchema = z
  .object({
    fullName: z.string().trim().min(2, "Full name must be at least 2 characters.").max(100),
    email: z.string().trim().email("Please enter a valid email address.").max(160).toLowerCase(),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .max(128)
      .regex(/[a-zA-Z]/, "Password must contain at least one letter.")
      .regex(/[0-9]/, "Password must contain at least one number."),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address.").max(160).toLowerCase(),
  password: z.string().min(1, "Password is required.").max(128),
  rememberMe: z.boolean().optional().default(false),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address.").max(160).toLowerCase(),
});

export const resetPasswordSchema = z
  .object({
    token: z.string().trim().min(16, "Invalid reset token.").max(256),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .max(128)
      .regex(/[a-zA-Z]/, "Password must contain at least one letter.")
      .regex(/[0-9]/, "Password must contain at least one number."),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2, "Full name must be at least 2 characters.").max(100),
  email: z.string().trim().email("Please enter a valid email address.").max(160).toLowerCase(),
  phone: z.string().trim().max(32).optional().default(""),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required.").max(128),
    newPassword: z
      .string()
      .min(8, "New password must be at least 8 characters.")
      .max(128)
      .regex(/[a-zA-Z]/, "New password must contain at least one letter.")
      .regex(/[0-9]/, "New password must contain at least one number."),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const updatePreferencesSchema = z.object({
  language: z.enum(["en", "ar"]).optional(),
  currency: z.enum(["INR", "QAR", "USD", "EUR", "GBP", "AED"]).optional(),
  compactView: z.boolean().optional(),
  notifyAnnouncements: z.boolean().optional(),
  notifySecurityAlerts: z.boolean().optional(),
  saveSearchHistory: z.boolean().optional(),
  profileVisibility: z.enum(["private", "standard"]).optional(),
});

export const deleteAccountSchema = z.object({
  password: z.string().min(1, "Password is required to delete your account."),
  confirmation: z.literal("DELETE", {
    error: "Please type DELETE to confirm account deletion.",
  }),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(100),
  email: z.string().trim().email("Please enter a valid email address.").max(160),
  phone: z.string().trim().max(32).optional().default(""),
  subject: z.string().trim().min(3, "Subject must be at least 3 characters.").max(160),
  message: z.string().trim().min(10, "Message must be at least 10 characters.").max(3000),
});

export const productSchema = z.object({
  name: z.string().trim().min(2, "Product name is required.").max(140),
  slug: z.string().trim().max(120).optional().default(""),
  categoryId: z.string().trim().min(1, "Category is required."),
  shortDescription: z.string().trim().min(5, "Short description is required.").max(280),
  description: z.string().trim().min(10, "Full description is required.").max(5000),
  price: z.number().min(0, "Price cannot be negative.").max(1000000).nullable().optional(),
  currency: z.string().trim().min(3).max(6).default("INR"),
  showPrice: z.boolean().default(true),
  availability: z.enum(["in_stock", "limited", "out_of_stock", "coming_soon"]).default("in_stock"),
  featured: z.boolean().default(false),
  imageUrl: safeOptionalUrl.refine((val) => val.length > 0, {
    message: "Product image is required.",
  }),
  specs: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(60),
        value: z.string().trim().min(1).max(160),
      })
    )
    .max(20)
    .optional()
    .default([]),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Category name is required.").max(100),
  slug: z.string().trim().max(100).optional().default(""),
  description: z.string().trim().min(4, "Description is required.").max(400),
  imageUrl: safeOptionalUrl.refine((val) => val.length > 0, {
    message: "Category image is required.",
  }),
  sortOrder: z.number().int().min(0).max(999).default(0),
});

export const siteSettingsSchema = z.object({
  heroTitle: z.string().trim().min(2).max(140),
  heroSubtitle: z.string().trim().min(4).max(320),
  brandIntroTitle: z.string().trim().min(2).max(140),
  brandIntroBody: z.string().trim().min(10).max(2000),
  orderingAnnouncement: z.string().trim().min(10).max(400),
  apkUrl: safeApkUrl,
  apkVersion: z.string().trim().max(60),
  apkNotes: z.string().trim().max(1000),
  supportPhone: z.string().trim().min(5).max(32),
  supportEmail: z.string().trim().email().max(160),
  supportHours: z.string().trim().min(2).max(140),
  bannerText: z.string().trim().max(260),
  bannerEnabled: z.boolean(),
});

export const adminUserUpdateSchema = z.object({
  status: z.enum(["active", "suspended"]).optional(),
  role: z.enum(["user", "admin"]).optional(),
});

export const adminContactUpdateSchema = z.object({
  status: z.enum(["new", "in_progress", "resolved"]),
  adminNotes: z.string().trim().max(2000).optional().default(""),
});
