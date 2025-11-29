import { Router } from "express";
import { users, categories, links } from "./db";
import bcrypt from "bcryptjs";
import { signToken, requireAuth } from "./auth";
import multer from "multer";
import path from "path";
import fs from "fs";
import { UPLOADS_DIR } from "./config";

const upload = multer({ dest: UPLOADS_DIR });
const r = Router();

r.post("/register", async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    res.status(400).json({ message: "invalid" });
    return;
  }
  const now = new Date().toISOString();
  const hash = bcrypt.hashSync(password, 10);
  try {
    const doc = await users.insertAsync({ username, password_hash: hash, created_at: now });
    const user = { id: doc._id, username: doc.username };
    const token = signToken(user);
    res.cookie("token", token, { httpOnly: true, sameSite: "lax", maxAge: 365 * 24 * 60 * 60 * 1000 });
    res.json(user);
  } catch {
    res.status(409).json({ message: "user_exists" });
  }
});

r.post("/login", async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    res.status(400).json({ message: "invalid" });
    return;
  }
  const row = await users.findOneAsync({ username });
  if (!row) {
    res.status(401).json({ message: "invalid" });
    return;
  }
  const ok = bcrypt.compareSync(password, row.password_hash);
  if (!ok) {
    res.status(401).json({ message: "invalid" });
    return;
  }
  const token = signToken({ id: row._id, username: row.username });
  res.cookie("token", token, { httpOnly: true, sameSite: "lax", maxAge: 365 * 24 * 60 * 60 * 1000 });
  res.json({ id: row._id, username: row.username });
});

r.post("/logout", (req, res) => {
  res.clearCookie("token");
  res.json({ ok: true });
});

r.get("/me", requireAuth, (req, res) => {
  const u = (req as any).user;
  res.json(u);
});

r.get("/categories", requireAuth, async (req, res) => {
  const u = (req as any).user;
  const cats = (await categories.find({ user_id: u.id }).sort({ sort_order: 1, _id: 1 }).execAsync()) as any[];
  const result = [] as any[];
  for (const c of cats) {
    const items = (await links.find({ user_id: u.id, category_id: c._id }).sort({ sort_order: 1, _id: 1 }).execAsync()) as any[];
    result.push({ id: c._id, name: c.name, sort_order: c.sort_order || 0, card_bg_color: c.card_bg_color, card_bg_opacity: c.card_bg_opacity, items: items.map((it: any) => ({ id: it._id, title: it.title, description: it.description, url: it.url, icon_url: it.icon_url, icon_file: it.icon_file, sort_order: it.sort_order || 0, category_id: c._id })) });
  }
  res.json(result);
});

r.post("/categories", requireAuth, async (req, res) => {
  const u = (req as any).user;
  const { name, sort_order, card_bg_color, card_bg_opacity } = req.body || {};
  if (!name) {
    res.status(400).json({ message: "invalid" });
    return;
  }
  const now = new Date().toISOString();
  const doc = await categories.insertAsync({ name, sort_order: sort_order ?? 0, user_id: u.id, created_at: now, card_bg_color: card_bg_color ?? null, card_bg_opacity: card_bg_opacity ?? null });
  res.json({ id: doc._id, name: doc.name, sort_order: doc.sort_order || 0, card_bg_color: doc.card_bg_color, card_bg_opacity: doc.card_bg_opacity });
});

r.put("/categories/:id", requireAuth, async (req, res) => {
  const u = (req as any).user;
  const id = String(req.params.id);
  const { name, sort_order, card_bg_color, card_bg_opacity } = req.body || {};
  const c = await categories.findOneAsync({ _id: id, user_id: u.id });
  if (!c) {
    res.status(404).json({ message: "not_found" });
    return;
  }
  await categories.updateAsync({ _id: id }, { $set: { name: name ?? c.name, sort_order: sort_order ?? c.sort_order, card_bg_color: card_bg_color ?? c.card_bg_color, card_bg_opacity: card_bg_opacity ?? c.card_bg_opacity } });
  res.json({ ok: true });
});

r.delete("/categories/:id", requireAuth, async (req, res) => {
  const u = (req as any).user;
  const id = String(req.params.id);
  await links.removeAsync({ category_id: id, user_id: u.id }, { multi: true });
  await categories.removeAsync({ _id: id, user_id: u.id }, {});
  res.json({ ok: true });
});

r.post("/categories/reorder", requireAuth, async (req, res) => {
  const u = (req as any).user;
  const arr = (req.body?.orders || []) as Array<{ id: string; sort_order: number }>;
  for (const it of arr) {
    await categories.updateAsync({ _id: String(it.id), user_id: u.id }, { $set: { sort_order: it.sort_order } });
  }
  res.json({ ok: true });
});

r.post("/links", requireAuth, upload.single("icon"), async (req, res) => {
  const u = (req as any).user;
  const { title, description, url, icon_url, category_id, sort_order } = req.body || {};
  if (!title || !url || !category_id) {
    if (req.file) fs.unlinkSync(req.file.path);
    res.status(400).json({ message: "invalid" });
    return;
  }
  const now = new Date().toISOString();
  const fileRel = req.file ? path.relative(UPLOADS_DIR, req.file.path) : undefined;
  const doc = await links.insertAsync({ title, description, url, icon_url, icon_file: fileRel, sort_order: sort_order ?? 0, category_id: String(category_id), user_id: u.id, created_at: now });
  res.json({ id: doc._id });
});

r.put("/links/:id", requireAuth, upload.single("icon"), async (req, res) => {
  const u = (req as any).user;
  const id = String(req.params.id);
  const exist = await links.findOneAsync({ _id: id, user_id: u.id });
  if (!exist) {
    if (req.file) fs.unlinkSync(req.file.path);
    res.status(404).json({ message: "not_found" });
    return;
  }
  const { title, description, url, icon_url, sort_order, category_id } = req.body || {};
  let iconFileRel: string | undefined = undefined;
  if (req.file) {
    iconFileRel = path.relative(UPLOADS_DIR, req.file.path);
    if (exist.icon_file) {
      const p = path.join(UPLOADS_DIR, exist.icon_file);
      if (fs.existsSync(p)) fs.unlinkSync(p);
    }
  }
  await links.updateAsync({ _id: id }, { $set: {
    title: title ?? exist.title,
    description: description ?? exist.description,
    url: url ?? exist.url,
    icon_url: icon_url ?? exist.icon_url,
    icon_file: iconFileRel ?? exist.icon_file,
    sort_order: sort_order ?? exist.sort_order,
    category_id: category_id ? String(category_id) : exist.category_id
  } });
  res.json({ ok: true });
});

r.delete("/links/:id", requireAuth, async (req, res) => {
  const u = (req as any).user;
  const id = String(req.params.id);
  const row = await links.findOneAsync({ _id: id, user_id: u.id });
  await links.removeAsync({ _id: id, user_id: u.id }, {});
  if (row?.icon_file) {
    const p = path.join(UPLOADS_DIR, row.icon_file);
    if (fs.existsSync(p)) fs.unlinkSync(p);
  }
  res.json({ ok: true });
});

r.post("/links/reorder", requireAuth, async (req, res) => {
  const u = (req as any).user;
  const arr = (req.body?.orders || []) as Array<{ id: string; sort_order: number }>;
  for (const it of arr) {
    await links.updateAsync({ _id: String(it.id), user_id: u.id }, { $set: { sort_order: it.sort_order } });
  }
  res.json({ ok: true });
});

r.get("/search", requireAuth, async (req, res) => {
  const u = (req as any).user;
  const q = String(req.query.q || "").trim();
  if (!q) {
    res.json([]);
    return;
  }
  const rows = (await links.find({ user_id: u.id, $or: [{ title: new RegExp(q, "i") }, { description: new RegExp(q, "i") }] }).sort({ sort_order: 1, _id: 1 }).execAsync()) as any[];
  res.json(rows.map((it: any) => ({ id: it._id, title: it.title, description: it.description, url: it.url, icon_url: it.icon_url, icon_file: it.icon_file, sort_order: it.sort_order, category_id: it.category_id })));
});

export default r;
