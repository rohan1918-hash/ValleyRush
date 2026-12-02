import assert from "node:assert/strict";

const BASE = process.env.VERIFY_BASE_URL || "http://127.0.0.1:3100";

function parseCookies(setCookieHeaders) {
  const jar = new Map();
  for (const raw of setCookieHeaders) {
    const first = raw.split(";")[0];
    const eq = first.indexOf("=");
    if (eq > 0) {
      const k = first.slice(0, eq).trim();
      const v = first.slice(eq + 1).trim();
      if (v) jar.set(k, v);
      else jar.delete(k);
    }
  }
  return jar;
}

function cookieHeader(jar) {
  return Array.from(jar.entries())
    .map(([k, v]) => `${k}=${v}`)
    .join("; ");
}

async function req(path, opts = {}) {
  const res = await fetch(`${BASE}${path}`, {
    redirect: "manual",
    ...opts,
  });
  const setCookies = res.headers.getSetCookie ? res.headers.getSetCookie() : [];
  return { res, setCookies };
}

async function run() {
  console.log("1. Checking public pages, categories, careers, favicon, 404, and SEO endpoints...");
  const categorySlugs = [
    "groceries-daily-essentials",
    "pharmacy-medicines",
    "mobiles-accessories",
    "laptops-computer-accessories",
    "audio-video",
    "home-appliances",
    "fashion-footwear",
  ];

  for (const path of [
    "/",
    "/products",
    "/categories",
    ...categorySlugs.map((s) => `/categories/${s}`),
    "/careers",
    "/search?q=groceries",
    "/about",
    "/support",
    "/contact",
    "/apk",
    "/login",
    "/signup",
    "/forgot-password",
    "/policies",
    "/policies/terms-of-use",
    "/policies/privacy-policy",
    "/policies/refund-policy",
    "/policies/shipping-policy",
    "/policies/seller-terms",
    "/policies/delivery-partner-terms",
    "/policies/grievance-redressal",
    "/policies/account-deletion",
    "/policies/cookie-policy",
    "/favicon.ico",
    "/icon.png",
    "/manifest.webmanifest",
    "/api/health",
    "/robots.txt",
    "/sitemap.xml",
  ]) {
    const { res } = await req(path);
    assert.equal(res.status, 200, `Expected 200 on ${path}, got ${res.status}`);
  }

  // Verify consolidated legacy/duplicate routes permanently redirect cleanly to canonical destinations
  for (const [legacyPath, expectedTarget] of [
    ["/carrier", "/careers"],
    ["/terms", "/policies/terms-of-use"],
    ["/privacy", "/policies/privacy-policy"],
    ["/refund-policy", "/policies/refund-policy"],
    ["/cookie-policy", "/policies/cookie-policy"],
    ["/policies/about-us", "/about"],
    ["/policies/contact-us", "/contact"],
  ]) {
    const redir = await req(legacyPath);
    assert.ok(
      redir.res.status === 307 || redir.res.status === 308,
      `Expected redirect on ${legacyPath}, got ${redir.res.status}`
    );
    assert.ok(
      redir.res.headers.get("location")?.includes(expectedTarget),
      `Expected ${legacyPath} to redirect to ${expectedTarget}, got ${redir.res.headers.get("location")}`
    );
  }

  // Verify custom 404 handling
  const notFoundRes = await req("/this-page-does-not-exist-check");
  assert.equal(notFoundRes.res.status, 404, "Expected 404 for nonexistent route");
  const notFoundHtml = await notFoundRes.res.text();
  assert.ok(notFoundHtml.includes("Page not found"), "Expected custom 404 UI");

  const homeHtml = await (await fetch(`${BASE}/`)).text();
  assert.ok(homeHtml.includes("Discover Valley Rush."), "Missing hero heading");
  assert.ok(
    homeHtml.includes(
      "Discover products on Valley Rush. To place an order, continue through the official Valley Rush APK."
    ),
    "Missing ordering announcement"
  );
  assert.ok(homeHtml.includes("OPEN VALLEY RUSH APK"), "Missing OPEN VALLEY RUSH APK CTA");
  assert.ok(homeHtml.includes("9103284250"), "Missing official support phone number");
  assert.ok(homeHtml.includes("U47912JK2026PTC020102"), "Missing official CIN");
  assert.ok(homeHtml.includes("Bandipora"), "Missing Bandipora brand context");
  assert.ok(homeHtml.includes("valley-rush-logo.png"), "Missing official logo");
  assert.ok(homeHtml.includes('href="/careers"'), "Missing Careers navigation link");
  assert.ok(homeHtml.includes('href="/policies/refund-policy"'), "Missing Refund Policy footer link");
  assert.ok(homeHtml.includes('href="/policies/cookie-policy"'), "Missing Cookie Policy footer link");
  assert.ok(homeHtml.includes("Valleyrush Hub Private Limited"), "Missing registered business name");
  assert.ok(homeHtml.includes("no hidden fees"), "Missing no-hidden-fees transparency disclosure");
  assert.ok(homeHtml.includes("Clear pricing, no surprises."), "Missing Charges & Payments section on homepage");
  assert.ok(homeHtml.includes("Cashfree Payments"), "Missing Cashfree Payments disclosure on homepage");
  assert.ok(!homeHtml.includes("Admin Console"), "Admin Console link must not appear in public footer");
  assert.ok(!homeHtml.includes("0 products"), "QR/count check: category product counts must be hidden");
  assert.ok(!homeHtml.includes("Scan to install"), "QR codes must be removed from homepage");

  const catsHtml = await (await fetch(`${BASE}/categories`)).text();
  assert.ok(!catsHtml.includes("0 items"), "Category item counts must be hidden on /categories");

  const productsHtml = await (await fetch(`${BASE}/products`)).text();
  assert.ok(
    productsHtml.includes("Live Stock") && productsHtml.includes("OPEN VALLEY RUSH APK"),
    "Products page must direct customers to download the app for live stock"
  );
  assert.ok(
    !productsHtml.includes("Scan with Android camera"),
    "QR code must be removed from /products"
  );

  const apkHtml = await (await fetch(`${BASE}/apk`)).text();
  assert.ok(apkHtml.includes("OPEN VALLEY RUSH APK"), "Missing /apk CTA");
  assert.ok(!apkHtml.includes("Scan to install on Android"), "QR code must be removed from /apk");
  assert.ok(apkHtml.includes("Bandipora Main Market"), "Missing Bandipora delivery radius copy on /apk");

  const careersHtml = await (await fetch(`${BASE}/careers`)).text();
  assert.ok(careersHtml.includes("Delivery Partner"), "Missing Delivery Partner on /careers");
  assert.ok(careersHtml.includes("Picker/Packer"), "Missing Picker/Packer on /careers");
  assert.ok(!careersHtml.includes("Order Picker"), "Order Picker & Packer should be merged into Picker/Packer");
  assert.ok(careersHtml.includes("mailto:") && careersHtml.includes("tel:"), "Missing direct email & phone contacts on /careers");
  assert.ok(!careersHtml.includes("<form"), "Careers page must not render an online application form");

  const homeHeaders = (await req("/")).res.headers;
  assert.equal(homeHeaders.get("x-frame-options"), "DENY");
  assert.equal(homeHeaders.get("x-content-type-options"), "nosniff");
  assert.equal(homeHeaders.get("x-powered-by"), null, "X-Powered-By header must be disabled");
  assert.ok(homeHeaders.get("content-security-policy")?.includes("default-src 'self'"));

  const healthJson = await (await fetch(`${BASE}/api/health`)).json();
  assert.equal(healthJson.ok, true, "Health endpoint must return ok: true");
  assert.equal(healthJson.status, "healthy");

  const manifestJson = await (await fetch(`${BASE}/manifest.webmanifest`)).json();
  assert.equal(manifestJson.short_name, "Valley Rush");

  // Verify CDN cache headers on static assets and AVIF/WebP image optimization
  const staticImgRes = await fetch(`${BASE}/images/valley-rush-logo.png`);
  assert.equal(staticImgRes.status, 200);
  assert.ok(
    staticImgRes.headers.get("cache-control")?.includes("immutable"),
    "Static /images assets must include immutable CDN cache header"
  );

  const webpRes = await fetch(
    `${BASE}/_next/image?url=%2Fimages%2Fcat-groceries.jpg&w=640&q=75`,
    { headers: { Accept: "image/avif,image/webp,*/*" } }
  );
  assert.equal(webpRes.status, 200, "Next image optimizer must serve 200");
  const optimizedMime = webpRes.headers.get("content-type") || "";
  assert.ok(
    optimizedMime.includes("image/avif") || optimizedMime.includes("image/webp"),
    `Expected AVIF or WebP content-type, got "${optimizedMime}"`
  );

  // Verify API pagination envelopes
  const pagedCats = await (await fetch(`${BASE}/api/categories?page=1&limit=3`)).json();
  assert.equal(pagedCats.categories.length, 3, "Expected paginated categories limit=3");
  assert.equal(pagedCats.pagination.page, 1);
  assert.equal(pagedCats.pagination.limit, 3);
  assert.equal(pagedCats.pagination.total, 7);
  assert.equal(pagedCats.pagination.hasMore, true);

  const pagedProds = await (await fetch(`${BASE}/api/products?page=1&limit=10`)).json();
  assert.ok(pagedProds.pagination && pagedProds.pagination.limit === 10, "Missing pagination metadata on /api/products");

  console.log("2. Checking protected routes redirect when unauthenticated...");
  for (const p of ["/settings", "/admin"]) {
    const { res } = await req(p);
    assert.ok(res.status === 307 || res.status === 302, `Expected redirect on ${p}, got ${res.status}`);
    assert.ok(res.headers.get("location")?.includes("/login"), `Expected redirect to /login on ${p}`);
  }

  console.log("3. Testing user signup, preferences update, RBAC, and account deletion...");
  const userEmail = `verify_${Date.now()}@example.com`;
  const userJar = new Map();
  let r = await req("/api/auth/signup", {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: BASE },
    body: JSON.stringify({
      fullName: "Test Customer",
      email: userEmail,
      password: "Password123",
      confirmPassword: "Password123",
    }),
  });
  assert.equal(r.res.status, 201, "Signup should return 201");
  for (const [k, v] of parseCookies(r.setCookies)) userJar.set(k, v);
  assert.ok(userJar.has("vr_session"), "Session cookie must be set");

  const signupBody = await r.res.json();
  assert.equal(signupBody.user.email, userEmail);
  assert.equal(signupBody.user.role, "user");

  r = await req("/api/admin/overview", {
    headers: { Cookie: cookieHeader(userJar) },
  });
  assert.equal(r.res.status, 403, "Normal user must receive 403 on /api/admin/overview");

  r = await req("/api/account/preferences", {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Origin: BASE,
      Cookie: cookieHeader(userJar),
    },
    body: JSON.stringify({ language: "en", currency: "INR", compactView: true }),
  });
  assert.equal(r.res.status, 200);
  const prefsRes = await r.res.json();
  assert.equal(prefsRes.user.preferences.currency, "INR");

  r = await req("/api/account/delete", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Origin: BASE,
      Cookie: cookieHeader(userJar),
    },
    body: JSON.stringify({ password: "Password123", confirmation: "DELETE" }),
  });
  assert.equal(r.res.status, 200);

  console.log("4. Testing Search & Contact endpoints...");
  for (const term of ["groceries", "medicines", "mobiles"]) {
    r = await req(`/api/search?q=${term}`);
    assert.equal(r.res.status, 200);
    const searchData = await r.res.json();
    assert.ok(
      searchData.categories.length >= 1,
      `Expected matching category for search term "${term}"`
    );
  }

  r = await req("/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: BASE },
    body: JSON.stringify({
      name: "Verification Visitor",
      email: "visitor@example.com",
      phone: "",
      subject: "Verification Inquiry",
      message: "Checking that contact submission stores properly without requiring optional phone.",
    }),
  });
  assert.equal(r.res.status, 201);
  const contactCreated = await r.res.json();

  console.log("5. Verifying zero fake seeded products, 7 Play Store categories, Admin CRUD, and image assets...");
  const adminJar = new Map();
  r = await req("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: BASE },
    body: JSON.stringify({
      email: process.env.ADMIN_SEED_EMAIL || "admin@valleyrush.com",
      password: process.env.ADMIN_SEED_PASSWORD || "ValleyRushAdmin!2026",
      rememberMe: false,
    }),
  });
  assert.equal(r.res.status, 200, "Admin login must succeed");
  for (const [k, v] of parseCookies(r.setCookies)) adminJar.set(k, v);

  r = await req("/api/admin/overview", {
    headers: { Cookie: cookieHeader(adminJar) },
  });
  assert.equal(r.res.status, 200);
  const overview = await r.res.json();
  assert.equal(overview.products.length, 0, `Expected 0 seeded fake products, got ${overview.products.length}`);
  assert.equal(overview.categories.length, 7, `Expected 7 Play Store categories, got ${overview.categories.length}`);
  assert.ok(overview.messages.some((m) => m.id === contactCreated.id));

  const imgPaths = new Set([
    ...overview.categories.map((c) => c.imageUrl),
    "/images/valley-rush-logo.png",
    "/images/about-editorial.jpg",
    "/images/career-delivery-partner.jpg",
    "/images/career-picker.jpg",
  ]);
  for (const imgPath of imgPaths) {
    const imgRes = await fetch(`${BASE}${imgPath}`);
    assert.equal(imgRes.status, 200, `Expected HTTP 200 for image ${imgPath}, got ${imgRes.status}`);
    assert.ok(!imgPath.endsWith(".svg"), `Expected photographic image, not SVG: ${imgPath}`);
  }

  // Admin creates a showcase product, verifies SSR detail page, then deletes it cleanly
  r = await req("/api/admin/products", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Origin: BASE,
      Cookie: cookieHeader(adminJar),
    },
    body: JSON.stringify({
      name: "Verification Test Showcase Item",
      categoryId: overview.categories[0].id,
      shortDescription: "Minimalist test item created during automated verification.",
      description: "Detailed verification description for automated API and SSR route checks.",
      price: null,
      currency: "INR",
      showPrice: false,
      availability: "in_stock",
      featured: false,
      imageUrl: "/images/cat-groceries.jpg",
      specs: [{ label: "Delivery", value: "Bandipora Main Market (20 km)" }],
    }),
  });
  assert.equal(r.res.status, 201, "Admin product create should return 201");
  const prodCreated = await r.res.json();

  const detailRes = await fetch(`${BASE}/products/${prodCreated.product.slug}`);
  assert.equal(detailRes.status, 200, "Admin-created product detail page should return 200");
  const detailHtml = await detailRes.text();
  assert.ok(detailHtml.includes("OPEN VALLEY RUSH APK"), "Missing APK button on detail page");
  assert.ok(detailHtml.includes("UPI, cards, wallets or COD"), "Missing trust highlights on detail page");

  r = await req(`/api/admin/products/${prodCreated.product.id}`, {
    method: "DELETE",
    headers: { Origin: BASE, Cookie: cookieHeader(adminJar) },
  });
  assert.equal(r.res.status, 200, "Admin product delete cleanup should succeed");

  r = await req(`/api/admin/messages/${contactCreated.id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Origin: BASE,
      Cookie: cookieHeader(adminJar),
    },
    body: JSON.stringify({ status: "resolved", adminNotes: "Verified via automated test" }),
  });
  assert.equal(r.res.status, 200);

  const initialSite = await (await fetch(`${BASE}/api/site`)).json();
  assert.equal(
    initialSite.settings.apkUrl,
    "https://play.google.com/store/apps/details?id=com.valleyrush.customer&hl=en_IN"
  );

  console.log("ALL END-TO-END CHECKS PASSED SUCCESSFULLY!");
}

run().catch((err) => {
  console.error("VERIFICATION FAILED:", err);
  process.exit(1);
});
