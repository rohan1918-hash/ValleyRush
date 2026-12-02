import "server-only";
import crypto from "node:crypto";
import type { DbAdapter } from "./driver";
import { hashPassword } from "../security";

const OFFICIAL_APP_URL =
  "https://play.google.com/store/apps/details?id=com.valleyrush.customer&hl=en_IN";

export async function seedDatabaseIfEmpty(db: DbAdapter): Promise<void> {
  const now = new Date().toISOString();

  const existingAdmin = await db.queryOne<{ id: string }>(
    "SELECT id FROM users WHERE role = $1 LIMIT 1",
    ["admin"]
  );
  const adminEmail = process.env.ADMIN_SEED_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_SEED_PASSWORD;
  const adminEmailValid = Boolean(adminEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adminEmail));
  const adminPasswordIsStrong = Boolean(
    adminPassword &&
      adminPassword.length >= 20 &&
      /[a-z]/.test(adminPassword) &&
      /[A-Z]/.test(adminPassword) &&
      /\d/.test(adminPassword) &&
      /[^A-Za-z0-9]/.test(adminPassword) &&
      !/(replace-with|change-me|example|valleyrushadmin!2026)/i.test(adminPassword)
  );
  const adminPasswordIsValid =
    process.env.NODE_ENV === "development"
      ? Boolean(adminPassword && adminPassword.length >= 8)
      : adminPasswordIsStrong;

  if (!existingAdmin && (!adminEmailValid || !adminPasswordIsValid)) {
    console.warn(
      process.env.NODE_ENV === "development"
        ? "[seed] Skipping admin user creation: set ADMIN_SEED_EMAIL and ADMIN_SEED_PASSWORD (8+ chars) to bootstrap an admin account."
        : "[seed] Skipping admin user creation: set ADMIN_SEED_EMAIL and a strong ADMIN_SEED_PASSWORD (20+ chars with uppercase, lowercase, number, and symbol) to bootstrap an admin account."
    );
  }

  // 1. Seed Site Settings if missing
  const settingsRow = await db.queryOne<{ id: string }>(
    "SELECT id FROM site_settings WHERE id = $1",
    ["default"]
  );
  if (!settingsRow) {
    await db.execute(
      `INSERT INTO site_settings (
        id, hero_title, hero_subtitle, brand_intro_title, brand_intro_body,
        ordering_announcement, apk_url, apk_version, apk_notes,
        support_phone, support_email, support_hours, banner_text, banner_enabled, updated_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
      ON CONFLICT (id) DO NOTHING`,
      [
        "default",
        "Discover Valley Rush.",
        "Valley Rush brings your neighbourhood shops in Bandipora to your phone. Browse verified local shops, order in a few taps, and pay when your order arrives.",
        "Neighbourhood shops in Bandipora, all in one place.",
        "Operated by Valleyrush Hub Private Limited, Valley Rush connects households within 20 km of Bandipora Main Market with verified local shops—including the Valley Rush official store. See clear MRP, discounts, and delivery fees upfront, follow your delivery partner live on the map, and pay in cash or by UPI when your order arrives.",
        "Discover products on Valley Rush. To place an order, continue through the official Valley Rush APK.",
        OFFICIAL_APP_URL,
        "Google Play · com.valleyrush.customer",
        "Download the official Valley Rush Android app to browse live local store inventory within 20 km of Bandipora Main Market, track your rider on the map, verify handover with your secure delivery code, and pay on delivery.",
        "+91 9103284250",
        "support@valleyrush.shop",
        "9:00 AM – 9:00 PM, all days",
        "Delivering within 20 km of Bandipora Main Market — pay by cash or UPI when your order arrives.",
        1,
        now,
      ]
    );
  }

  // 2. Seed initial Admin account if no admin user exists and valid credentials are configured
  if (!existingAdmin && adminEmailValid && adminPasswordIsValid && adminEmail && adminPassword) {
    const adminHash = await hashPassword(adminPassword);
    const defaultPrefs = JSON.stringify({
      language: "en",
      currency: "INR",
      compactView: false,
      notifyAnnouncements: true,
      notifySecurityAlerts: true,
      saveSearchHistory: true,
      profileVisibility: "private",
    });

    await db.execute(
      `INSERT INTO users (id, full_name, email, phone, password_hash, role, status, email_verified, preferences_json, created_at, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
       ON CONFLICT (email) DO NOTHING`,
      [
        crypto.randomUUID(),
        "Valley Rush Administrator",
        adminEmail,
        "+91 9103284250",
        adminHash,
        "admin",
        "active",
        1,
        defaultPrefs,
        now,
        now,
      ]
    );
  }

  // 3. Seed official Play Store categories (zero fake products or invented prices)
  const existingCategory = await db.queryOne<{ id: string }>("SELECT id FROM categories LIMIT 1");
  if (!existingCategory) {
    const categories = [
      {
        id: "cat-groceries",
        name: "Groceries & Daily Essentials",
        slug: "groceries-daily-essentials",
        description:
          "Fresh fruits, vegetables, milk, bakery items, cooking staples, and daily essentials from local stores in Bandipora.",
        imageUrl: "/images/cat-groceries.jpg",
        sortOrder: 1,
      },
      {
        id: "cat-medicines",
        name: "Pharmacy & Medicines",
        slug: "pharmacy-medicines",
        description:
          "Everyday medicines, vitamins, thermometers, and household first-aid essentials from verified local pharmacies.",
        imageUrl: "/images/cat-medicines.jpg",
        sortOrder: 2,
      },
      {
        id: "cat-mobiles",
        name: "Mobiles & Accessories",
        slug: "mobiles-accessories",
        description:
          "Smartphones, smartwatches, fast chargers, power banks, and mobile accessories from local shops.",
        imageUrl: "/images/cat-mobiles.jpg",
        sortOrder: 3,
      },
      {
        id: "cat-laptops",
        name: "Laptops & Computer Accessories",
        slug: "laptops-computer-accessories",
        description:
          "Laptops, keyboards, mice, desk lighting, cables, and accessories for study and work.",
        imageUrl: "/images/cat-workspace.jpg",
        sortOrder: 4,
      },
      {
        id: "cat-audio",
        name: "Audio & Video",
        slug: "audio-video",
        description:
          "Headphones, true wireless earbuds, speakers, and everyday audio and video gear.",
        imageUrl: "/images/cat-audio.jpg",
        sortOrder: 5,
      },
      {
        id: "cat-appliances",
        name: "Home Appliances",
        slug: "home-appliances",
        description:
          "Practical home and kitchen appliances, kettles, speakers, and household essentials.",
        imageUrl: "/images/cat-home.jpg",
        sortOrder: 6,
      },
      {
        id: "cat-fashion",
        name: "Fashion & Footwear",
        slug: "fashion-footwear",
        description:
          "Everyday handbags, clothing, footwear, and seasonal styles from Bandipora fashion stores.",
        imageUrl: "/images/cat-fashion.jpg",
        sortOrder: 7,
      },
    ];

    for (const c of categories) {
      await db.execute(
        `INSERT INTO categories (id, name, slug, description, image_url, sort_order, created_at, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
         ON CONFLICT (id) DO NOTHING`,
        [c.id, c.name, c.slug, c.description, c.imageUrl, c.sortOrder, now, now]
      );
    }
  }
}
