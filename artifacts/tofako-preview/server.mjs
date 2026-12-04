import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  statSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { dirname, extname, resolve, sep } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
import express from "express";
import multer from "multer";

const appDir = dirname(fileURLToPath(import.meta.url));
const isDist = process.argv.includes("--dist");
const siteDir = resolve(appDir, "site");
const siteRoot = resolve(appDir, isDist ? "dist/public" : "site");
const uploadsRoot = resolve(siteDir, "uploads");
const configPath = resolve(siteDir, "site-config.json");
const authPath = resolve(appDir, "admin-auth.json");
const dbPath = resolve(appDir, "tofako.db");
const port = Number(process.env.PORT ?? 3000);

const DEFAULT_CONFIG = {
  sections: {
    praca: true,
    galeria: true,
    kontakt: true,
    predajne: true,
    produkty: true,
    chlebicky: true,
    velkoodberatelia: true,
    sviatocne: true,
  },
  notices: [],
  popups: [],
  content: {},
  predajne: [],
  storeImages: {},
  footer: {
    ico: "36190950",
    email: "bistro@tofako.sk",
    icdph: "SK2021696692",
    phone: "0908 753 993",
    address: "Družstevná 1189/7, Sečovce",
    facebook: "https://www.facebook.com/tofakosro",
    brandText:
      "Rodinná pekáreň od roku 1992. Každý deň pečieme čerstvé a poctivé pečivo pre vás a vašu rodinu.",
    copyright: "© 2025 Tofako plus s.r.o. Všetky práva vyhradené.",
    instagram: "https://www.instagram.com",
    companyName: "Tofako plus s.r.o.",
  },
};

function hashPassword(password, saltHex = randomBytes(16).toString("hex")) {
  const derived = scryptSync(password, saltHex, 64).toString("hex");
  return { salt: saltHex, hash: derived };
}

function loadLegacyAuth() {
  if (existsSync(authPath)) {
    try {
      const parsed = JSON.parse(readFileSync(authPath, "utf-8"));
      if (parsed && typeof parsed.salt === "string" && typeof parsed.hash === "string") {
        return parsed;
      }
    } catch {
      // fall through to re-init
    }
  }
  const initial = hashPassword(process.env.ADMIN_PASSWORD || "admin123");
  writeFileSync(authPath, JSON.stringify(initial, null, 2), "utf-8");
  return initial;
}

function normalizeConfig(raw) {
  const cfg = raw && typeof raw === "object" ? raw : {};
  return {
    sections:
      cfg.sections && typeof cfg.sections === "object" && !Array.isArray(cfg.sections)
        ? cfg.sections
        : { ...DEFAULT_CONFIG.sections },
    notices: Array.isArray(cfg.notices) ? cfg.notices : [],
    popups: Array.isArray(cfg.popups) ? cfg.popups : [],
    content:
      cfg.content && typeof cfg.content === "object" && !Array.isArray(cfg.content)
        ? cfg.content
        : {},
    predajne: Array.isArray(cfg.predajne) ? cfg.predajne : [],
    storeImages:
      cfg.storeImages &&
      typeof cfg.storeImages === "object" &&
      !Array.isArray(cfg.storeImages)
        ? cfg.storeImages
        : {},
    footer:
      cfg.footer && typeof cfg.footer === "object" && !Array.isArray(cfg.footer)
        ? cfg.footer
        : { ...DEFAULT_CONFIG.footer },
  };
}

function loadLegacyConfig() {
  if (existsSync(configPath)) {
    try {
      return normalizeConfig(JSON.parse(readFileSync(configPath, "utf-8")));
    } catch {
      // fall back to default
    }
  }
  return normalizeConfig(DEFAULT_CONFIG);
}

// Local SQL test database mirroring the WebSupport MariaDB `admin_config` schema
const db = new DatabaseSync(dbPath);
db.exec(`
  CREATE TABLE IF NOT EXISTS admin_config (
    id            INTEGER PRIMARY KEY,
    password_hash TEXT NOT NULL,
    notices       TEXT NOT NULL DEFAULT '[]',
    popups        TEXT NOT NULL DEFAULT '[]',
    sections      TEXT NOT NULL DEFAULT '{}',
    content       TEXT NOT NULL DEFAULT '{}',
    predajne      TEXT NOT NULL DEFAULT '[]',
    store_images  TEXT NOT NULL DEFAULT '{}',
    footer        TEXT NOT NULL DEFAULT '{}',
    updated_at    TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`);

function parseJsonSafe(raw, fallback) {
  if (typeof raw !== "string" || !raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function initFromDatabase() {
  const row = db.prepare("SELECT * FROM admin_config WHERE id = 1 LIMIT 1").get();
  if (row) {
    let parsedAuth = parseJsonSafe(row.password_hash, null);
    if (!parsedAuth || typeof parsedAuth.salt !== "string" || typeof parsedAuth.hash !== "string") {
      parsedAuth = loadLegacyAuth();
      db.prepare("UPDATE admin_config SET password_hash = ? WHERE id = 1").run(
        JSON.stringify(parsedAuth),
      );
    }
    const cfg = normalizeConfig({
      sections: parseJsonSafe(row.sections, DEFAULT_CONFIG.sections),
      notices: parseJsonSafe(row.notices, []),
      popups: parseJsonSafe(row.popups, []),
      content: parseJsonSafe(row.content, {}),
      predajne: parseJsonSafe(row.predajne, []),
      storeImages: parseJsonSafe(row.store_images, {}),
      footer: parseJsonSafe(row.footer, DEFAULT_CONFIG.footer),
    });
    return { auth: parsedAuth, config: cfg };
  }

  const seedAuth = loadLegacyAuth();
  const seedCfg = loadLegacyConfig();
  db.prepare(`
    INSERT INTO admin_config
      (id, password_hash, notices, popups, sections, content, predajne, store_images, footer)
    VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    JSON.stringify(seedAuth),
    JSON.stringify(seedCfg.notices),
    JSON.stringify(seedCfg.popups),
    JSON.stringify(seedCfg.sections),
    JSON.stringify(seedCfg.content),
    JSON.stringify(seedCfg.predajne),
    JSON.stringify(seedCfg.storeImages),
    JSON.stringify(seedCfg.footer),
  );
  return { auth: seedAuth, config: seedCfg };
}

const initialDbState = initFromDatabase();
let authState = initialDbState.auth;
let siteConfig = initialDbState.config;

function verifyPassword(password) {
  if (typeof password !== "string" || !password) return false;
  const candidate = scryptSync(password, authState.salt, 64);
  const stored = Buffer.from(authState.hash, "hex");
  if (candidate.length !== stored.length) return false;
  return timingSafeEqual(candidate, stored);
}

function setPassword(newPassword) {
  authState = hashPassword(newPassword);
  const authSerialized = JSON.stringify(authState);
  db.prepare(
    "UPDATE admin_config SET password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = 1",
  ).run(authSerialized);
  writeFileSync(authPath, JSON.stringify(authState, null, 2), "utf-8");
}

function saveConfig() {
  siteConfig = normalizeConfig(siteConfig);
  db.prepare(`
    UPDATE admin_config
    SET notices = ?, popups = ?, sections = ?, content = ?, predajne = ?, store_images = ?, footer = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = 1
  `).run(
    JSON.stringify(siteConfig.notices),
    JSON.stringify(siteConfig.popups),
    JSON.stringify(siteConfig.sections),
    JSON.stringify(siteConfig.content),
    JSON.stringify(siteConfig.predajne),
    JSON.stringify(siteConfig.storeImages),
    JSON.stringify(siteConfig.footer),
  );
  const serialized = JSON.stringify(siteConfig, null, 2);
  writeFileSync(configPath, serialized, "utf-8");
  if (isDist) {
    const distConfigPath = resolve(siteRoot, "site-config.json");
    if (existsSync(siteRoot)) {
      writeFileSync(distConfigPath, serialized, "utf-8");
    }
  }
}

function toPublicConfig(cfg = siteConfig) {
  return {
    sections: cfg.sections ?? {},
    notices: cfg.notices ?? [],
    popups: cfg.popups ?? [],
    content: cfg.content ?? {},
    predajne: cfg.predajne ?? [],
    storeImages: cfg.storeImages ?? {},
    footer: cfg.footer ?? {},
  };
}

function requireAuth(req, res, next) {
  const auth = req.headers.authorization ?? "";
  const match = /^Bearer\s+(.+)$/i.exec(auth);
  if (!match || !verifyPassword(match[1])) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  next();
}

const mimeExtMap = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/gif": "gif",
  "image/webp": "webp",
  "image/svg+xml": "svg",
  "application/pdf": "pdf",
};

const extMimeMap = {
  ".css": "text/css; charset=utf-8",
  ".gif": "image/gif",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".pdf": "application/pdf",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".webp": "image/webp",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

function guessExt(origName, mime) {
  if (mimeExtMap[mime]) return mimeExtMap[mime];
  const ext = extname(origName || "").replace(/^\./, "").toLowerCase();
  return ext && /^[a-z0-9]+$/.test(ext) ? ext : "bin";
}

function saveUploadBuffer(file, subdir, fixedName = null) {
  const ext = guessExt(file.originalname, file.mimetype);
  const name = fixedName
    ? `${fixedName}.${ext}`
    : `${Date.now()}_${Math.floor(100 + Math.random() * 900)}.${ext}`;
  const dir = resolve(uploadsRoot, subdir);
  if (dir !== uploadsRoot && !dir.startsWith(`${uploadsRoot}${sep}`)) {
    throw new Error("Neplatný priečinok");
  }
  mkdirSync(dir, { recursive: true });
  const dest = resolve(dir, name);
  writeFileSync(dest, file.buffer);
  return `/uploads/${subdir}/${name}`;
}

function deleteUploadUrl(url) {
  if (typeof url !== "string" || !url.startsWith("/uploads/")) return;
  const rel = url.slice("/uploads/".length);
  const target = resolve(uploadsRoot, rel);
  if (!target.startsWith(`${uploadsRoot}${sep}`)) return;
  if (existsSync(target)) {
    try {
      unlinkSync(target);
    } catch {
      // ignore unlink error
    }
  }
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 64 * 1024 * 1024 },
});

function isPlainObject(val) {
  return Boolean(val) && typeof val === "object" && !Array.isArray(val);
}

const app = express();

app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  if (req.method === "OPTIONS") {
    res.sendStatus(200);
    return;
  }
  next();
});

app.use(express.json({ limit: "25mb" }));

// ---- API Routes ----
app.get("/api/healthz", (_req, res) => {
  const row = db.prepare("SELECT id FROM admin_config WHERE id = 1").get();
  res.json({ status: "ok", db: row ? "sqlite-admin_config" : "empty" });
});

app.get("/api/admin/config", (_req, res) => {
  res.json(toPublicConfig());
});

app.get("/api/produkty-download/:key", (req, res) => {
  const key = req.params.key;
  const validKeys = ["chlebicky", "kanapky", "katalog"];
  if (!validKeys.includes(key)) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  const downloads = siteConfig.content?.produktyDownloads ?? {};
  const item = downloads[key];
  if (!item) {
    res.status(404).json({ error: "Súbor nebol nahraný" });
    return;
  }
  if (item.url && typeof item.url === "string" && item.url.startsWith("/uploads/")) {
    const filePath = resolve(uploadsRoot, item.url.slice("/uploads/".length));
    if (!filePath.startsWith(`${uploadsRoot}${sep}`) || !existsSync(filePath)) {
      res.status(404).json({ error: "Súbor neexistuje na disku" });
      return;
    }
    const ext = extname(filePath).toLowerCase();
    res.setHeader("Content-Type", extMimeMap[ext] ?? "application/octet-stream");
    res.download(filePath, item.filename || `download${ext}`);
    return;
  }
  if (item.data && typeof item.data === "string") {
    const buf = Buffer.from(item.data, "base64");
    res.setHeader("Content-Type", item.mimeType ?? "application/octet-stream");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${(item.filename || "download").replace(/"/g, "")}"`,
    );
    res.send(buf);
    return;
  }
  res.status(404).json({ error: "Neplatný záznam" });
});

app.post("/api/admin/login", (req, res) => {
  const password = req.body?.password;
  if (!password) {
    res.status(400).json({ error: "Chýba heslo" });
    return;
  }
  if (!verifyPassword(password)) {
    res.status(401).json({ ok: false, error: "Nesprávne heslo" });
    return;
  }
  res.json({ ok: true });
});

app.post("/api/admin/change-password", requireAuth, (req, res) => {
  const newPass = req.body?.newPassword;
  if (typeof newPass !== "string" || newPass.length < 4) {
    res.status(400).json({ ok: false, error: "Heslo musí mať aspoň 4 znaky" });
    return;
  }
  setPassword(newPass);
  res.json({ ok: true });
});

app.put("/api/admin/config", requireAuth, (req, res) => {
  const body = req.body ?? {};
  let changed = false;
  for (const key of ["content", "popups", "sections"]) {
    if (body[key] !== undefined) {
      siteConfig[key] = body[key];
      changed = true;
    }
  }
  if (!changed) {
    res.status(400).json({ error: "Žiadne polia" });
    return;
  }
  saveConfig();
  res.json({ ok: true, ...toPublicConfig() });
});

app.put("/api/admin/notices", requireAuth, (req, res) => {
  if (!Array.isArray(req.body?.notices)) {
    res.status(400).json({ error: "notices musí byť pole" });
    return;
  }
  siteConfig.notices = req.body.notices;
  saveConfig();
  res.json({ ok: true, ...toPublicConfig() });
});

app.put("/api/admin/footer", requireAuth, (req, res) => {
  if (!isPlainObject(req.body?.footer)) {
    res.status(400).json({ error: "footer musí byť objekt" });
    return;
  }
  siteConfig.footer = req.body.footer;
  saveConfig();
  res.json({ ok: true, ...toPublicConfig() });
});

app.put("/api/admin/predajne", requireAuth, (req, res) => {
  if (!Array.isArray(req.body?.predajne)) {
    res.status(400).json({ error: "predajne musí byť pole" });
    return;
  }
  siteConfig.predajne = req.body.predajne;
  saveConfig();
  res.json({ ok: true, ...toPublicConfig() });
});

app.post("/api/admin/store-image", requireAuth, upload.single("image"), (req, res) => {
  const storeTitle = req.body?.store ?? "";
  const rawType = req.body?.type ?? "";
  const type = String(rawType).replace(/[^a-zA-Z0-9_\-]/g, "_");
  if (!storeTitle || !type) {
    res.status(400).json({ error: "Chýba store alebo type" });
    return;
  }
  if (!req.file || !req.file.mimetype.startsWith("image/")) {
    res.status(400).json({ error: "Povolené sú iba obrázky" });
    return;
  }
  if (req.file.size > 16 * 1024 * 1024) {
    res.status(400).json({ error: "Obrázok je príliš veľký (max 16 MB)" });
    return;
  }
  const storeDir =
    String(storeTitle).replace(/[^a-zA-Z0-9_\-]/g, "_") ||
    createHash("sha1").update(String(storeTitle)).digest("hex").slice(0, 10);
  const oldUrl = siteConfig.storeImages?.[storeTitle]?.[type];
  if (oldUrl) deleteUploadUrl(oldUrl);
  const url = saveUploadBuffer(req.file, `stores/${storeDir}`, type);
  if (!isPlainObject(siteConfig.storeImages)) siteConfig.storeImages = {};
  if (!isPlainObject(siteConfig.storeImages[storeTitle])) {
    siteConfig.storeImages[storeTitle] = {};
  }
  siteConfig.storeImages[storeTitle][type] = url;
  saveConfig();
  res.json({ ok: true, url, storeImages: siteConfig.storeImages });
});

app.delete("/api/admin/store-image", requireAuth, (req, res) => {
  const storeTitle = req.body?.store;
  const type = req.body?.type;
  if (!storeTitle || !type) {
    res.status(400).json({ error: "Chýba store alebo type" });
    return;
  }
  const oldUrl = siteConfig.storeImages?.[storeTitle]?.[type];
  if (oldUrl) deleteUploadUrl(oldUrl);
  if (siteConfig.storeImages?.[storeTitle]?.[type]) {
    delete siteConfig.storeImages[storeTitle][type];
    if (Object.keys(siteConfig.storeImages[storeTitle]).length === 0) {
      delete siteConfig.storeImages[storeTitle];
    }
  }
  saveConfig();
  res.json({ ok: true, storeImages: siteConfig.storeImages });
});

app.post("/api/admin/produkty-download", requireAuth, upload.single("file"), (req, res) => {
  const validKeys = ["chlebicky", "kanapky", "katalog"];
  const key = req.body?.key;
  if (!key || !validKeys.includes(key)) {
    res.status(400).json({ error: "Neplatný kľúč" });
    return;
  }
  if (
    !req.file ||
    (!req.file.mimetype.startsWith("image/") &&
      req.file.mimetype !== "application/pdf")
  ) {
    res.status(400).json({ error: "Povolené sú obrázky alebo PDF" });
    return;
  }
  if (!isPlainObject(siteConfig.content)) siteConfig.content = {};
  if (!isPlainObject(siteConfig.content.produktyDownloads)) {
    siteConfig.content.produktyDownloads = {};
  }
  const oldUrl = siteConfig.content.produktyDownloads[key]?.url;
  if (oldUrl) deleteUploadUrl(oldUrl);
  const url = saveUploadBuffer(req.file, "downloads", `${key}_${Date.now()}`);
  siteConfig.content.produktyDownloads[key] = {
    filename: req.file.originalname || "download",
    url,
  };
  saveConfig();
  res.json({ ok: true, key, url, content: siteConfig.content });
});

app.delete("/api/admin/produkty-download", requireAuth, (req, res) => {
  const validKeys = ["chlebicky", "kanapky", "katalog"];
  const key = req.body?.key;
  if (!key || !validKeys.includes(key)) {
    res.status(400).json({ error: "Neplatný kľúč" });
    return;
  }
  const oldUrl = siteConfig.content?.produktyDownloads?.[key]?.url;
  if (oldUrl) deleteUploadUrl(oldUrl);
  if (siteConfig.content?.produktyDownloads?.[key]) {
    delete siteConfig.content.produktyDownloads[key];
  }
  saveConfig();
  res.json({ ok: true, content: siteConfig.content });
});

app.post("/api/admin/export", requireAuth, (_req, res) => {
  res.json(toPublicConfig());
});

app.post("/api/admin/hero-slide", requireAuth, upload.single("image"), (req, res) => {
  if (!req.file || !req.file.mimetype.startsWith("image/")) {
    res.status(400).json({ error: "Povolené sú iba obrázky" });
    return;
  }
  if (req.file.size > 16 * 1024 * 1024) {
    res.status(400).json({ error: "Obrázok je príliš veľký (max 16 MB)" });
    return;
  }
  const id = String(Date.now() + Math.floor(Math.random() * 1000));
  const url = saveUploadBuffer(req.file, "hero");
  if (!isPlainObject(siteConfig.content)) siteConfig.content = {};
  if (!Array.isArray(siteConfig.content.heroSlides)) {
    siteConfig.content.heroSlides = [];
  }
  siteConfig.content.heroSlides.push({ id, url });
  saveConfig();
  res.json({ ok: true, id, url, content: siteConfig.content });
});

app.delete("/api/admin/hero-slide", requireAuth, (req, res) => {
  const id = req.body?.id;
  if (!id) {
    res.status(400).json({ error: "Chýba id" });
    return;
  }
  if (Array.isArray(siteConfig.content?.heroSlides)) {
    const found = siteConfig.content.heroSlides.find((s) => s.id === id);
    if (found?.url) deleteUploadUrl(found.url);
    siteConfig.content.heroSlides = siteConfig.content.heroSlides.filter(
      (s) => s.id !== id,
    );
  }
  saveConfig();
  res.json({ ok: true, content: siteConfig.content });
});

const validAboutKeys = [
  "grid22_0",
  "grid22_1",
  "grid22_2",
  "grid22_3",
  "grid23_0",
  "grid23_1",
  "grid23_2",
];

app.post("/api/admin/about-image", requireAuth, upload.single("image"), (req, res) => {
  const key = req.body?.key;
  if (!key || !validAboutKeys.includes(key)) {
    res.status(400).json({ error: "Neplatný kľúč" });
    return;
  }
  if (!req.file || !req.file.mimetype.startsWith("image/")) {
    res.status(400).json({ error: "Povolené sú iba obrázky" });
    return;
  }
  if (req.file.size > 16 * 1024 * 1024) {
    res.status(400).json({ error: "Obrázok je príliš veľký (max 16 MB)" });
    return;
  }
  if (!isPlainObject(siteConfig.content)) siteConfig.content = {};
  if (!isPlainObject(siteConfig.content.aboutImages)) {
    siteConfig.content.aboutImages = {};
  }
  const oldUrl = siteConfig.content.aboutImages[key];
  if (oldUrl) deleteUploadUrl(oldUrl);
  const url = saveUploadBuffer(req.file, "about", key);
  siteConfig.content.aboutImages[key] = url;
  saveConfig();
  res.json({ ok: true, content: siteConfig.content });
});

app.delete("/api/admin/about-image", requireAuth, (req, res) => {
  const key = req.body?.key;
  if (!key) {
    res.status(400).json({ error: "Chýba key" });
    return;
  }
  const oldUrl = siteConfig.content?.aboutImages?.[key];
  if (oldUrl) deleteUploadUrl(oldUrl);
  if (siteConfig.content?.aboutImages?.[key]) {
    delete siteConfig.content.aboutImages[key];
  }
  saveConfig();
  res.json({ ok: true, content: siteConfig.content });
});

app.post("/api/admin/gallery-image", requireAuth, upload.single("image"), (req, res) => {
  if (!req.file || !req.file.mimetype.startsWith("image/")) {
    res.status(400).json({ error: "Povolené sú iba obrázky" });
    return;
  }
  if (req.file.size > 16 * 1024 * 1024) {
    res.status(400).json({ error: "Obrázok je príliš veľký (max 16 MB)" });
    return;
  }
  const id = String(Date.now() + Math.floor(Math.random() * 1000));
  const url = saveUploadBuffer(req.file, "gallery");
  if (!isPlainObject(siteConfig.content)) siteConfig.content = {};
  if (!Array.isArray(siteConfig.content.galleryImages)) {
    siteConfig.content.galleryImages = [];
  }
  siteConfig.content.galleryImages.push({ id, url });
  saveConfig();
  res.json({ ok: true, id, url, content: siteConfig.content });
});

app.delete("/api/admin/gallery-image", requireAuth, (req, res) => {
  const id = req.body?.id;
  if (!id) {
    res.status(400).json({ error: "Chýba id" });
    return;
  }
  if (Array.isArray(siteConfig.content?.galleryImages)) {
    const found = siteConfig.content.galleryImages.find((img) => img.id === id);
    if (found?.url) deleteUploadUrl(found.url);
    siteConfig.content.galleryImages = siteConfig.content.galleryImages.filter(
      (img) => img.id !== id,
    );
  }
  saveConfig();
  res.json({ ok: true, content: siteConfig.content });
});

app.post("/api/admin/chlebicky-image", requireAuth, upload.single("image"), (req, res) => {
  if (!req.file || !req.file.mimetype.startsWith("image/")) {
    res.status(400).json({ error: "Povolené sú iba obrázky" });
    return;
  }
  if (req.file.size > 16 * 1024 * 1024) {
    res.status(400).json({ error: "Obrázok je príliš veľký (max 16 MB)" });
    return;
  }
  const id = String(Date.now() + Math.floor(Math.random() * 1000));
  const url = saveUploadBuffer(req.file, "chlebicky");
  if (!isPlainObject(siteConfig.content)) siteConfig.content = {};
  if (!Array.isArray(siteConfig.content.chlebickyImages)) {
    siteConfig.content.chlebickyImages = [];
  }
  siteConfig.content.chlebickyImages.push({ id, url });
  saveConfig();
  res.json({ ok: true, id, url, content: siteConfig.content });
});

app.delete("/api/admin/chlebicky-image", requireAuth, (req, res) => {
  const id = req.body?.id;
  if (!id) {
    res.status(400).json({ error: "Chýba id" });
    return;
  }
  if (Array.isArray(siteConfig.content?.chlebickyImages)) {
    const found = siteConfig.content.chlebickyImages.find((img) => img.id === id);
    if (found?.url) deleteUploadUrl(found.url);
    siteConfig.content.chlebickyImages = siteConfig.content.chlebickyImages.filter(
      (img) => img.id !== id,
    );
  }
  saveConfig();
  res.json({ ok: true, content: siteConfig.content });
});

app.put("/api/admin/praca", requireAuth, (req, res) => {
  if (!isPlainObject(siteConfig.content)) siteConfig.content = {};
  if ("pracaBenefits" in (req.body ?? {})) {
    siteConfig.content.pracaBenefits = req.body.pracaBenefits;
  }
  if ("pracaPonuky" in (req.body ?? {})) {
    siteConfig.content.pracaPonuky = req.body.pracaPonuky;
  }
  saveConfig();
  res.json({ ok: true, content: siteConfig.content });
});

app.post("/api/admin/praca-image", requireAuth, upload.single("image"), (req, res) => {
  const id = req.body?.id;
  if (!id) {
    res.status(400).json({ error: "Chýba id" });
    return;
  }
  if (!req.file || !req.file.mimetype.startsWith("image/")) {
    res.status(400).json({ error: "Povolené sú iba obrázky" });
    return;
  }
  if (req.file.size > 16 * 1024 * 1024) {
    res.status(400).json({ error: "Obrázok je príliš veľký (max 16 MB)" });
    return;
  }
  const safeId = String(id).replace(/[^a-zA-Z0-9]/g, "_");
  const url = saveUploadBuffer(req.file, "praca", `job_${safeId}`);
  if (!isPlainObject(siteConfig.content)) siteConfig.content = {};
  if (!Array.isArray(siteConfig.content.pracaPonuky)) {
    siteConfig.content.pracaPonuky = [];
  }
  for (const item of siteConfig.content.pracaPonuky) {
    if (item.id === id) {
      item.imageUrl = url;
      break;
    }
  }
  saveConfig();
  res.json({ ok: true, content: siteConfig.content });
});

app.put("/api/admin/sviatocne", requireAuth, (req, res) => {
  if (!isPlainObject(siteConfig.content)) siteConfig.content = {};
  if ("sviatocneText" in (req.body ?? {})) {
    siteConfig.content.sviatocneText = req.body.sviatocneText;
  }
  saveConfig();
  res.json({ ok: true, content: siteConfig.content });
});

app.post("/api/admin/sviatocne-image", requireAuth, upload.single("image"), (req, res) => {
  if (!req.file || !req.file.mimetype.startsWith("image/")) {
    res.status(400).json({ error: "Povolené sú iba obrázky" });
    return;
  }
  if (req.file.size > 16 * 1024 * 1024) {
    res.status(400).json({ error: "Obrázok je príliš veľký (max 16 MB)" });
    return;
  }
  if (!isPlainObject(siteConfig.content)) siteConfig.content = {};
  const oldUrl = siteConfig.content.sviatocneImage;
  if (oldUrl) deleteUploadUrl(oldUrl);
  const url = saveUploadBuffer(req.file, "sviatocne", "sviatocne");
  siteConfig.content.sviatocneImage = url;
  saveConfig();
  res.json({ ok: true, content: siteConfig.content });
});

app.put("/api/admin/velkoodberatelia", requireAuth, (req, res) => {
  const velkoContact = req.body?.velkoContact;
  if (!isPlainObject(velkoContact)) {
    res.status(400).json({ error: "velkoContact musí byť objekt" });
    return;
  }
  if (!isPlainObject(siteConfig.content)) siteConfig.content = {};
  siteConfig.content.velkoContact = velkoContact;
  saveConfig();
  res.json({ ok: true, content: siteConfig.content });
});

app.all("/api/{*splat}", (req, res) => {
  res.status(404).json({
    error: `Endpoint neexistuje: ${req.method} ${req.path}`,
  });
});

function resolvePublicBaseUrl(req) {
  const canon = siteConfig.content?.seo?.canonicalBase;
  if (typeof canon === "string" && canon.trim()) {
    return canon.trim().replace(/\/+$/, "");
  }
  const proto = req.get("x-forwarded-proto")?.split(",")[0]?.trim() || req.protocol || "https";
  const host = req.get("x-forwarded-host")?.split(",")[0]?.trim() || req.get("host") || `localhost:${port}`;
  return `${proto}://${host}`;
}

app.get("/sitemap.xml", (req, res) => {
  const base = resolvePublicBaseUrl(req);
  const sections = isPlainObject(siteConfig.sections) ? siteConfig.sections : {};
  const seoPages = isPlainObject(siteConfig.content?.seo?.pages)
    ? siteConfig.content.seo.pages
    : {};
  const today = new Date().toISOString().slice(0, 10);
  const routes = [
    { path: "/", section: null, prio: "1.0", freq: "weekly" },
    { path: "/produkty", section: "produkty", prio: "0.9", freq: "weekly" },
    { path: "/chlebicky", section: "chlebicky", prio: "0.9", freq: "weekly" },
    { path: "/predajne", section: "predajne", prio: "0.9", freq: "weekly" },
    { path: "/galeria", section: "galeria", prio: "0.7", freq: "weekly" },
    { path: "/velkoodberatelia", section: "velkoodberatelia", prio: "0.7", freq: "monthly" },
    { path: "/praca", section: "praca", prio: "0.7", freq: "weekly" },
    { path: "/kontakt", section: "kontakt", prio: "0.8", freq: "monthly" },
    { path: "/sviatocne", section: "sviatocne", prio: "0.6", freq: "weekly" },
  ];
  const escapeXml = (s) =>
    String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  const urls = routes
    .filter((r) => (!r.section || sections[r.section] !== false) && !seoPages[r.path]?.noindex)
    .map(
      (r) =>
        `  <url>\n    <loc>${escapeXml(base + r.path)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${r.freq}</changefreq>\n    <priority>${r.prio}</priority>\n  </url>`,
    );
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
  res.setHeader("Cache-Control", "no-cache");
  res.type("application/xml; charset=utf-8").send(xml);
});

app.get("/robots.txt", (req, res) => {
  const base = resolvePublicBaseUrl(req);
  const robotsIndex = siteConfig.content?.seo?.robotsIndex !== false;
  const lines = robotsIndex
    ? ["User-agent: *", "Allow: /", "Disallow: /api/", "", `Sitemap: ${base}/sitemap.xml`]
    : ["User-agent: *", "Disallow: /"];
  res.setHeader("Cache-Control", "no-cache");
  res.type("text/plain; charset=utf-8").send(lines.join("\n") + "\n");
});

const SEO_PAGE_DEFAULTS = {
  "/": {
    label: "Úvod / O nás",
    title: "Tofako – Pekáreň | Čerstvé pečivo, chlebíčky a kanapky",
    description:
      "Tradičná rodinná pekáreň Tofako od roku 1992. Každý deň čerstvý chlieb, pečivo, chlebíčky, kanapky a zákusky v Sečovciach, Košiciach a okolí.",
  },
  "/produkty": {
    label: "Produkty",
    title: "Produkty – Čerstvý chlieb, pečivo a zákusky | Tofako",
    description:
      "Pozrite si ponuku pekárne Tofako: každý deň čerstvý chlieb, rožky, sladké a slané pečivo, chlebíčky, kanapky aj cukrárske výrobky na stiahnutie v PDF.",
  },
  "/chlebicky": {
    label: "Chlebíčky a kanapky",
    title: "Chlebíčky a kanapky na objednávku | Tofako – Pekáreň",
    description:
      "Ručne pripravované slovenské chlebíčky a miniatúrne kanapky na oslavy, svadby a firemné akcie. Objednajte v predajniach Tofako alebo telefonicky.",
  },
  "/predajne": {
    label: "Naše predajne",
    title: "Naše predajne – Sečovce, Košice, Trebišov | Tofako",
    description:
      "Nájdite najbližšiu predajňu Tofako v Sečovciach, Košiciach, Trebišove, Michalovciach, Vranove nad Topľou či Parchovanoch vrátane otváracích hodín.",
  },
  "/galeria": {
    label: "Galéria",
    title: "Galéria – Výrobky a predajne pekárne Tofako",
    description:
      "Fotogaléria čerstvého pečiva, chlebíčkov, cukrárskych výrobkov a našich predajní pekárne Tofako.",
  },
  "/velkoodberatelia": {
    label: "Veľkoodberatelia",
    title: "Veľkoodberatelia – Pečivo pre firmy a reštaurácie | Tofako",
    description:
      "Spoľahlivý rozvoz čerstvého pečiva pre reštaurácie, kaviarne, hotely, školy a obchody na východnom Slovensku s individuálnymi podmienkami.",
  },
  "/praca": {
    label: "Pracovné ponuky",
    title: "Pracovné ponuky – Kariéra v pekárni Tofako",
    description:
      "Pridajte sa k tímu rodinnej pekárne Tofako. Pozrite si aktuálne voľné pracovné miesta a benefity v stabilnej slovenskej firme.",
  },
  "/kontakt": {
    label: "Kontakt",
    title: "Kontakt a adresa pekárne | Tofako – Pekáreň",
    description:
      "Kontaktujte pekáreň Tofako plus s.r.o. v Sečovciach telefonicky na 0908 753 993 alebo e-mailom na bistro@tofako.sk.",
  },
  "/sviatocne": {
    label: "Otváracie hodiny - sviatky",
    title: "Otváracie hodiny počas sviatkov | Tofako – Pekáreň",
    description:
      "Aktuálne otváracie hodiny našich predajní Tofako počas vianočných a novoročných sviatkov.",
  },
};

function escapeHtmlAttr(val) {
  return String(val || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function parseServerOpeningHours(hoursInput) {
  const dayTokens = [
    { re: /^(po|pondelok|mo|mon|monday)$/i, schema: "Monday" },
    { re: /^(ut|utorok|tu|tue|tuesday)$/i, schema: "Tuesday" },
    { re: /^(st|streda|we|wed|wednesday)$/i, schema: "Wednesday" },
    { re: /^(št|st|štvrtok|stvrtok|th|thu|thursday)$/i, schema: "Thursday" },
    { re: /^(pi|pia|piatok|fr|fri|friday)$/i, schema: "Friday" },
    { re: /^(so|sobota|sa|sat|saturday)$/i, schema: "Saturday" },
    { re: /^(ne|nedeľa|nedela|su|sun|sunday)$/i, schema: "Sunday" },
  ];
  const dayOrder = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const dayShort = {
    Monday: "Mo",
    Tuesday: "Tu",
    Wednesday: "We",
    Thursday: "Th",
    Friday: "Fr",
    Saturday: "Sa",
    Sunday: "Su",
  };
  const resolveDay = (raw) => {
    const s = String(raw || "").trim();
    const hit = dayTokens.find((d) => d.re.test(s));
    return hit ? hit.schema : null;
  };
  const specs = [];
  const compact = [];
  for (const segment of String(hoursInput || "").trim().split(/[\n,;]+/)) {
    const seg = segment.trim();
    if (!seg) continue;
    const m = seg.match(/^(.+?)\s+(\d{1,2}:\d{2})\s*[–—-]\s*(\d{1,2}:\d{2})$/);
    if (!m) continue;
    const cleaned = m[1].trim().replace(/[–—]/g, "-");
    let days = [];
    if (cleaned.includes("-")) {
      const [p1, p2] = cleaned.split("-");
      const d1 = resolveDay(p1);
      const d2 = resolveDay(p2);
      if (d1 && d2) {
        const i1 = dayOrder.indexOf(d1);
        const i2 = dayOrder.indexOf(d2);
        if (i1 !== -1 && i2 !== -1 && i1 <= i2) {
          days = dayOrder.slice(i1, i2 + 1);
        }
      }
    } else {
      const single = resolveDay(cleaned);
      if (single) days = [single];
    }
    if (!days.length) continue;
    const opens = m[2].length === 4 ? `0${m[2]}` : m[2];
    const closes = m[3].length === 4 ? `0${m[3]}` : m[3];
    specs.push({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: days.length === 1 ? days[0] : days,
      opens,
      closes,
    });
    const dayTag = days.length > 1 ? `${dayShort[days[0]]}-${dayShort[days[days.length - 1]]}` : dayShort[days[0]];
    compact.push(`${dayTag} ${opens}-${closes}`);
  }
  return { specs, compact };
}

function renderHtmlWithLiveSeo(rawHtml, pathname, baseUrl) {
  const seo = isPlainObject(siteConfig.content?.seo) ? siteConfig.content.seo : {};
  const footer = isPlainObject(siteConfig.footer) ? siteConfig.footer : {};
  const biz = isPlainObject(seo.business) ? seo.business : {};
  const normPath = pathname.replace(/\/+$/, "") || "/";
  const routeKey = SEO_PAGE_DEFAULTS[normPath] ? normPath : "/";
  const defPage = SEO_PAGE_DEFAULTS[routeKey];
  const userPages = isPlainObject(seo.pages) ? seo.pages : {};
  const pageSeo = isPlainObject(userPages[routeKey]) ? userPages[routeKey] : {};

  const siteName = (typeof seo.siteName === "string" && seo.siteName.trim()) || "Tofako – Pekáreň";
  const defTitle =
    (typeof seo.defaultTitle === "string" && seo.defaultTitle.trim()) || SEO_PAGE_DEFAULTS["/"].title;
  const defDesc =
    (typeof seo.defaultDescription === "string" && seo.defaultDescription.trim()) ||
    SEO_PAGE_DEFAULTS["/"].description;

  const title = (typeof pageSeo.title === "string" && pageSeo.title.trim()) || (routeKey === "/" ? defTitle : defPage.title);
  const desc = (typeof pageSeo.description === "string" && pageSeo.description.trim()) || (routeKey === "/" ? defDesc : defPage.description);
  const ogTitle = (typeof pageSeo.ogTitle === "string" && pageSeo.ogTitle.trim()) || title;
  const ogDesc = (typeof pageSeo.ogDescription === "string" && pageSeo.ogDescription.trim()) || desc;
  const keywords =
    (typeof pageSeo.keywords === "string" && pageSeo.keywords.trim()) ||
    (typeof seo.keywords === "string" && seo.keywords.trim()) ||
    "pekáreň Tofako, čerstvý chlieb, pečivo, chlebíčky, kanapky, zákusky, Sečovce, Košice, Trebišov, Michalovce, Vranov nad Topľou";

  const toAbs = (val) => {
    const v = String(val || "").trim() || "/tofako-logo.png";
    if (/^https?:\/\//i.test(v)) return v;
    return `${baseUrl}${v.startsWith("/") ? "" : "/"}${v}`;
  };

  const canonicalUrl = `${baseUrl}${routeKey === "/" ? "/" : routeKey}`;
  const ogImg = toAbs(seo.ogImage || "/tofako-logo.png");
  const robots = seo.robotsIndex !== false && !pageSeo.noindex ? "index, follow" : "noindex, nofollow";
  const legalName = (typeof biz.legalName === "string" && biz.legalName.trim()) || "Tofako plus s.r.o.";

  const sameAs = [];
  if (typeof footer.facebook === "string" && footer.facebook.trim()) sameAs.push(footer.facebook.trim());
  if (typeof footer.instagram === "string" && footer.instagram.trim()) sameAs.push(footer.instagram.trim());

  const parsedHours = parseServerOpeningHours(biz.openingHours || "Mo-Fr 06:00-17:00, Sa 06:00-12:00");
  const departments = [];
  if (Array.isArray(siteConfig.predajne)) {
    for (const city of siteConfig.predajne) {
      if (!city || !Array.isArray(city.stores)) continue;
      for (const st of city.stores) {
        if (!st || !st.title) continue;
        const telObj = Array.isArray(st.contacts)
          ? st.contacts.find((c) => c && typeof c === "object" && typeof c.href === "string" && c.href.startsWith("tel:"))
          : null;
        const dep = {
          "@type": "Bakery",
          name: `${biz.name || "Tofako"} – ${st.title}`,
        };
        if (st.address) {
          dep.address = {
            "@type": "PostalAddress",
            streetAddress: st.address,
            addressLocality: city.city || "",
            addressCountry: biz.addressCountry || "SK",
          };
        }
        if (telObj) dep.telephone = telObj.href.replace(/^tel:/, "");
        if (Array.isArray(st.hours) && st.hours.length) {
          const parsedSt = parseServerOpeningHours(st.hours.map((r) => `${r[0] || ""} ${r[1] || ""}`).join(", "));
          if (parsedSt.specs.length) dep.openingHoursSpecification = parsedSt.specs;
        }
        departments.push(dep);
      }
    }
  }

  const bakerySchema = {
    "@context": "https://schema.org",
    "@type": "Bakery",
    "@id": `${baseUrl}/#bakery`,
    name: (typeof biz.name === "string" && biz.name.trim()) || siteName,
    legalName,
    description: defDesc,
    url: `${baseUrl}/`,
    logo: toAbs("/tofako-logo.png"),
    image: ogImg,
    foundingDate: (typeof biz.foundingDate === "string" && biz.foundingDate.trim()) || "1992",
    priceRange: (typeof biz.priceRange === "string" && biz.priceRange.trim()) || "€",
    telephone: (typeof biz.telephone === "string" && biz.telephone.trim()) || footer.phone || "+421908753993",
    email: (typeof biz.email === "string" && biz.email.trim()) || footer.email || "bistro@tofako.sk",
    servesCuisine: "Pekárenské výrobky, chlieb, pečivo, chlebíčky, kanapky, zákusky",
    address: {
      "@type": "PostalAddress",
      streetAddress: (typeof biz.streetAddress === "string" && biz.streetAddress.trim()) || footer.address || "Družstevná 1189/7",
      addressLocality: (typeof biz.addressLocality === "string" && biz.addressLocality.trim()) || "Sečovce",
      postalCode: (typeof biz.postalCode === "string" && biz.postalCode.trim()) || "078 01",
      addressCountry: "SK",
    },
    areaServed: ["Sečovce", "Košice", "Trebišov", "Michalovce", "Vranov nad Topľou", "Parchovany"],
  };
  if (parsedHours.compact.length) bakerySchema.openingHours = parsedHours.compact;
  if (parsedHours.specs.length) bakerySchema.openingHoursSpecification = parsedHours.specs;
  if (sameAs.length) bakerySchema.sameAs = sameAs;
  if (departments.length) bakerySchema.department = departments;

  const schemaPayload =
    routeKey === "/"
      ? bakerySchema
      : {
          "@context": "https://schema.org",
          "@graph": [
            bakerySchema,
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Domov", item: `${baseUrl}/` },
                { "@type": "ListItem", position: 2, name: defPage.label, item: canonicalUrl },
              ],
            },
          ],
        };

  const lines = [
    `    <title>${escapeHtmlAttr(title)}</title>`,
    `    <meta name="description" content="${escapeHtmlAttr(desc)}" />`,
    `    <meta name="keywords" content="${escapeHtmlAttr(keywords)}" />`,
    `    <meta name="author" content="${escapeHtmlAttr(legalName)}" />`,
    `    <meta name="robots" content="${escapeHtmlAttr(robots)}" />`,
    `    <meta name="theme-color" content="#3a3530" />`,
    `    <link rel="canonical" id="tf-canonical" href="${escapeHtmlAttr(canonicalUrl)}" />`,
    `    <meta property="og:type" content="website" />`,
    `    <meta property="og:locale" content="sk_SK" />`,
    `    <meta property="og:site_name" content="${escapeHtmlAttr(siteName)}" />`,
    `    <meta property="og:url" content="${escapeHtmlAttr(canonicalUrl)}" />`,
    `    <meta property="og:title" content="${escapeHtmlAttr(ogTitle)}" />`,
    `    <meta property="og:description" content="${escapeHtmlAttr(ogDesc)}" />`,
    `    <meta property="og:image" content="${escapeHtmlAttr(ogImg)}" />`,
    `    <meta property="og:image:alt" content="${escapeHtmlAttr(ogTitle)}" />`,
    `    <meta name="twitter:card" content="summary_large_image" />`,
    `    <meta name="twitter:title" content="${escapeHtmlAttr(ogTitle)}" />`,
    `    <meta name="twitter:description" content="${escapeHtmlAttr(ogDesc)}" />`,
    `    <meta name="twitter:image" content="${escapeHtmlAttr(ogImg)}" />`,
  ];
  if (typeof seo.googleVerification === "string" && seo.googleVerification.trim()) {
    lines.push(`    <meta name="google-site-verification" content="${escapeHtmlAttr(seo.googleVerification.trim())}" />`);
  }
  if (typeof seo.facebookVerification === "string" && seo.facebookVerification.trim()) {
    lines.push(`    <meta name="facebook-domain-verification" content="${escapeHtmlAttr(seo.facebookVerification.trim())}" />`);
  }
  lines.push(
    `    <script type="application/ld+json" id="tf-schema-jsonld">\n${JSON.stringify(schemaPayload, null, 2).replace(/</g, "\\u003c")}\n    </script>`,
  );

  return rawHtml.replace(
    /<!--\s*TF_SEO_START\s*-->[\s\S]*?<!--\s*TF_SEO_END\s*-->/,
    `<!-- TF_SEO_START -->\n${lines.join("\n")}\n    <!-- TF_SEO_END -->`,
  );
}

// ---- Static file serving & SPA fallback ----
app.use("/uploads", express.static(uploadsRoot, { dotfiles: "deny" }));

app.use((req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.status(405).set("Allow", "GET, HEAD").send("Method not allowed");
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(req.path || "/");
  } catch {
    res.status(400).send("Bad request");
    return;
  }

  if (
    pathname.includes("\0") ||
    pathname.split("/").some((segment) => segment.startsWith(".")) ||
    /\.(?:php\d*|phtml|phar)$/i.test(pathname)
  ) {
    res.status(404).send("Not found");
    return;
  }

  let filePath = resolve(siteRoot, `.${pathname}`);
  if (filePath !== siteRoot && !filePath.startsWith(`${siteRoot}${sep}`)) {
    res.status(403).send("Forbidden");
    return;
  }

  if (existsSync(filePath) && statSync(filePath).isDirectory()) {
    filePath = resolve(filePath, "index.html");
  }

  if (!existsSync(filePath) || !statSync(filePath).isFile()) {
    if (extname(pathname)) {
      res.status(404).send("Not found");
      return;
    }
    filePath = resolve(siteRoot, "index.html");
  }

  const extension = extname(filePath).toLowerCase();
  const baseName = pathname.split("/").pop() || "";
  const noCache =
    extension === ".html" ||
    baseName === "i18n.js" ||
    baseName === "seo.js" ||
    baseName === "site-config.json";
  res.setHeader(
    "Cache-Control",
    noCache ? "no-cache" : "public, max-age=3600",
  );
  res.setHeader("X-Content-Type-Options", "nosniff");

  if (extension === ".html" && filePath === resolve(siteRoot, "index.html")) {
    const rawHtml = readFileSync(filePath, "utf-8");
    const html = renderHtmlWithLiveSeo(rawHtml, pathname, resolvePublicBaseUrl(req));
    res.type("text/html; charset=utf-8").send(html);
    return;
  }

  res.setHeader(
    "Content-Type",
    extMimeMap[extension] ?? "application/octet-stream",
  );
  res.sendFile(filePath);
});

app.listen(port, "0.0.0.0", () => {
  process.stdout.write(`Tofako server listening on ${port}\n`);
});
