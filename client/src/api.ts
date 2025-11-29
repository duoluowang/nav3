import axios from "axios";

const api = axios.create({ withCredentials: true });

export function register(username: string, password: string) {
  return api.post("/api/register", { username, password });
}

export function login(username: string, password: string) {
  return api.post("/api/login", { username, password });
}

export function logout() {
  return api.post("/api/logout");
}

export function me() {
  return api.get("/api/me");
}

export function getCategories() {
  return api.get("/api/categories");
}

export function createCategory(name: string) {
  return api.post("/api/categories", { name });
}

export function updateCategory(id: string, data: Partial<{ name: string; sort_order: number; card_bg_color: string; card_bg_opacity: number }>) {
  return api.put(`/api/categories/${id}`, data);
}

export function deleteCategory(id: string) {
  return api.delete(`/api/categories/${id}`);
}

export function reorderCategories(orders: Array<{ id: string; sort_order: number }>) {
  return api.post("/api/categories/reorder", { orders });
}

export function createLink(data: { title: string; description?: string; url: string; icon_url?: string; category_id: string; sort_order?: number; iconFile?: File | null }) {
  const fd = new FormData();
  fd.append("title", data.title);
  if (data.description) fd.append("description", data.description);
  fd.append("url", data.url);
  if (data.icon_url) fd.append("icon_url", data.icon_url);
  fd.append("category_id", String(data.category_id));
  if (data.sort_order != null) fd.append("sort_order", String(data.sort_order));
  if (data.iconFile) fd.append("icon", data.iconFile);
  return api.post("/api/links", fd);
}

export function updateLink(id: string, data: Partial<{ title: string; description: string; url: string; icon_url: string; sort_order: number; category_id: string; iconFile: File | null }>) {
  const fd = new FormData();
  for (const k of Object.keys(data) as Array<keyof typeof data>) {
    const v = data[k];
    if (v == null) continue;
    if (k === "iconFile" && v instanceof File) fd.append("icon", v);
    else fd.append(String(k), String(v));
  }
  return api.put(`/api/links/${id}`, fd);
}

export function deleteLink(id: string) {
  return api.delete(`/api/links/${id}`);
}

export function reorderLinks(orders: Array<{ id: string; sort_order: number }>) {
  return api.post("/api/links/reorder", { orders });
}

export function searchSite(q: string) {
  return api.get(`/api/search`, { params: { q } });
}

export function iconUrl(row: { icon_url?: string | null; icon_file?: string | null }) {
  if (row.icon_url) return row.icon_url as string;
  if (row.icon_file) return `/uploads/icons/${row.icon_file}`;
  return "/public/default-icon.svg";
}
