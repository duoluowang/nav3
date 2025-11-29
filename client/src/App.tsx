import { useEffect, useState } from "react";
import { login, register, me, logout, getCategories, createCategory, updateCategory, deleteCategory, createLink, updateLink, deleteLink, reorderCategories, reorderLinks, iconUrl, searchSite } from "./api";

type User = { id: string; username: string };
type LinkItem = { id: string; title: string; description?: string | null; url: string; icon_url?: string | null; icon_file?: string | null; sort_order: number; category_id: string };
type Category = { id: string; name: string; sort_order: number; card_bg_color?: string | null; card_bg_opacity?: number | null; items: LinkItem[] };
type Theme = { accent: string; ring: string; cardBg: string; headerBg: string; border: string; button: string };
const THEMES: Theme[] = [
  { accent: "text-rose-700", ring: "ring-rose-200", cardBg: "bg-white", headerBg: "bg-rose-50", border: "border-rose-200", button: "bg-rose-600" },
  { accent: "text-violet-700", ring: "ring-violet-200", cardBg: "bg-white", headerBg: "bg-violet-50", border: "border-violet-200", button: "bg-violet-600" },
  { accent: "text-emerald-700", ring: "ring-emerald-200", cardBg: "bg-white", headerBg: "bg-emerald-50", border: "border-emerald-200", button: "bg-emerald-600" },
  { accent: "text-sky-700", ring: "ring-sky-200", cardBg: "bg-white", headerBg: "bg-sky-50", border: "border-sky-200", button: "bg-sky-600" },
  { accent: "text-orange-700", ring: "ring-orange-200", cardBg: "bg-white", headerBg: "bg-orange-50", border: "border-orange-200", button: "bg-orange-600" },
  { accent: "text-cyan-700", ring: "ring-cyan-200", cardBg: "bg-white", headerBg: "bg-cyan-50", border: "border-cyan-200", button: "bg-cyan-600" },
  { accent: "text-amber-700", ring: "ring-amber-200", cardBg: "bg-white", headerBg: "bg-amber-50", border: "border-amber-200", button: "bg-amber-600" },
  { accent: "text-lime-700", ring: "ring-lime-200", cardBg: "bg-white", headerBg: "bg-lime-50", border: "border-lime-200", button: "bg-lime-600" },
];
const DEFAULT_ICON = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 24 24' fill='none'><rect width='24' height='24' rx='6' fill='%23e5e7eb'/><path d='M9.5 14.5l5-5m-6 2a3 3 0 000 4.243l.757.757a3 3 0 004.243 0l2.828-2.828a3 3 0 000-4.243l-.757-.757a3 3 0 00-4.243 0' stroke='%2363748b' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/></svg>";

function AuthGate({ onAuthed }: { onAuthed: (u: User) => void }) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    me().then(r => onAuthed(r.data)).catch(() => {});
  }, []);
  const submit = () => {
    const fn = mode === "login" ? login : register;
    fn(username, password)
      .then(r => onAuthed(r.data))
      .catch(() => setError("账号或密码错误"));
  };
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
      <div className="w-full max-w-sm bg-white rounded-xl shadow p-6 space-y-4">
        <h1 className="text-xl font-semibold text-slate-800 text-center">极简导航</h1>
        <div className="space-y-2">
          <input className="w-full border rounded px-3 py-2" placeholder="用户名" value={username} onChange={e => setUsername(e.target.value)} />
          <input className="w-full border rounded px-3 py-2" placeholder="密码" type="password" value={password} onChange={e => setPassword(e.target.value)} />
        </div>
        {error && <div className="text-red-600 text-sm">{error}</div>}
        <button className="w-full bg-slate-800 text-white rounded py-2" onClick={submit}>{mode === "login" ? "登录" : "注册并登录"}</button>
        <div className="text-center text-sm text-slate-600">
          <button className="underline" onClick={() => setMode(mode === "login" ? "register" : "login")}>{mode === "login" ? "没有账号？注册" : "已有账号？登录"}</button>
        </div>
      </div>
    </div>
  );
}

function SiteSearchBox({ onResults }: { onResults: (items: LinkItem[]) => void }) {
  const [q, setQ] = useState("");
  useEffect(() => {
    const s = q.trim();
    let t: any;
    if (!s) {
      onResults([]);
    } else {
      t = setTimeout(() => {
        searchSite(s).then(r => onResults(r.data));
      }, 300);
    }
    return () => { if (t) clearTimeout(t); };
  }, [q]);
  return (
    <div className="bg-white rounded-2xl shadow p-4 transition ease-out hover:shadow-md focus-within:shadow-md focus-within:-translate-y-0.5 focus-within:scale-[1.01]">
      <div className="flex gap-2">
        <input className="flex-1 border rounded-lg px-3 py-2 focus:outline-none" placeholder="站内搜索" value={q} onChange={e => setQ(e.target.value)} />
      </div>
    </div>
  );
}

function EngineSearchBox() {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [engine, setEngine] = useState<"baidu" | "bing" | "google">("baidu");
  const doSearch = () => {
    const map: Record<string, string> = {
      baidu: `https://www.baidu.com/s?wd=${encodeURIComponent(q)}`,
      bing: `https://www.bing.com/search?q=${encodeURIComponent(q)}`,
      google: `https://www.google.com/search?q=${encodeURIComponent(q)}`
    };
    window.open(map[engine], "_blank");
  };
  const name = engine === "baidu" ? "百度" : engine === "bing" ? "必应" : "谷歌";
  return (
    <div className="bg-white rounded-2xl shadow p-4 transition ease-out hover:shadow-md focus-within:shadow-md focus-within:-translate-y-0.5 focus-within:scale-[1.01]">
      <div className="flex items-stretch gap-2">
        <div className="relative flex-1">
          <input className="w-full border rounded-lg pl-3 pr-24 py-2 focus:outline-none" placeholder="搜索引擎" value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => { if (e.key === "Enter") doSearch(); }} />
          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-2">
            <div className="relative">
              <button className="px-3 py-1 rounded-md border bg-white" onClick={() => setOpen(!open)}>{name}</button>
              {open && (
                <div className="absolute right-0 mt-2 w-28 border rounded-md bg-white shadow">
                  <button className="block w-full text-left px-3 py-2 text-sm hover:bg-slate-100" onClick={() => { setEngine("baidu"); setOpen(false); }}>百度</button>
                  <button className="block w-full text-left px-3 py-2 text-sm hover:bg-slate-100" onClick={() => { setEngine("bing"); setOpen(false); }}>必应</button>
                  <button className="block w-full text-left px-3 py-2 text-sm hover:bg-slate-100" onClick={() => { setEngine("google"); setOpen(false); }}>谷歌</button>
                </div>
              )}
            </div>
            <button className="px-3 py-1 rounded-md bg-indigo-600 text-white" onClick={doSearch}>搜索</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ItemCard({ it, onEdit, onDelete, onMove, showActions, theme, bgColorStyle }: { it: LinkItem; onEdit: () => void; onDelete: () => void; onMove: (dir: -1 | 1) => void; showActions: boolean; theme: Theme; bgColorStyle?: React.CSSProperties }) {
  return (
    <div className={"overflow-hidden rounded-2xl p-4 flex flex-col gap-2 shadow-sm hover:shadow-md transition ease-out " + theme.cardBg} style={bgColorStyle}>
      <a className="flex items-center gap-3 overflow-hidden" href={it.url} target="_blank">
        <img src={iconUrl(it) || DEFAULT_ICON} onError={(e) => { (e.currentTarget as HTMLImageElement).src = DEFAULT_ICON; }} className={"w-12 h-12 rounded-lg"} />
        <div className="flex-1">
          <div className="font-semibold text-slate-900 text-base leading-tight">{it.title}</div>
          {it.description && <div className="text-xs mt-1">{it.description}</div>}
          <div className={"text-xs mt-1 truncate"}>{it.url}</div>
        </div>
      </a>
      {showActions && (
        <div className="flex gap-2 justify-end text-sm">
          <button className="px-2 py-1 rounded bg-slate-200" onClick={() => onMove(-1)}>上移</button>
          <button className="px-2 py-1 rounded bg-slate-200" onClick={() => onMove(1)}>下移</button>
          <button className="px-2 py-1 rounded bg-slate-600 text-white" onClick={onEdit}>编辑</button>
          <button className="px-2 py-1 rounded bg-red-600 text-white" onClick={onDelete}>删除</button>
        </div>
      )}
    </div>
  );
}

function AddEditItem({ open, onClose, categoryId, initial, onSaved }: { open: boolean; onClose: () => void; categoryId: string; initial?: Partial<LinkItem>; onSaved: () => void }) {
  const [title, setTitle] = useState(initial?.title || "");
  const [url, setUrl] = useState(initial?.url || "");
  const [description, setDescription] = useState(initial?.description || "");
  const [iconUrlInput, setIconUrlInput] = useState(initial?.icon_url || "");
  const [iconFile, setIconFile] = useState<File | null>(null);
  useEffect(() => {
    if (open) {
      setTitle(initial?.title || "");
      setUrl(initial?.url || "");
      setDescription(initial?.description || "");
      setIconUrlInput(initial?.icon_url || "");
      setIconFile(null);
    }
  }, [open]);
  if (!open) return null;
  const save = () => {
    if (initial?.id) {
      updateLink(initial.id, { title, url, description, icon_url: iconUrlInput, iconFile }).then(() => onSaved());
    } else {
      createLink({ title, url, description, icon_url: iconUrlInput, category_id: categoryId, iconFile }).then(() => onSaved());
    }
  };
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
      <div className="bg-white rounded-xl p-4 w-full max-w-lg space-y-3">
        <div className="text-lg font-semibold">{initial?.id ? "编辑导航" : "添加导航"}</div>
        <div className="grid grid-cols-1 gap-2">
          <input className="border rounded px-3 py-2" placeholder="标题" value={title} onChange={e => setTitle(e.target.value)} />
          <input className="border rounded px-3 py-2" placeholder="链接" value={url} onChange={e => setUrl(e.target.value)} />
          <textarea className="border rounded px-3 py-2" placeholder="描述" value={description || ""} onChange={e => setDescription(e.target.value)} />
          <input className="border rounded px-3 py-2" placeholder="图标地址" value={iconUrlInput} onChange={e => setIconUrlInput(e.target.value)} />
          <input type="file" accept="image/*" onChange={e => setIconFile(e.target.files?.[0] || null)} />
        </div>
        <div className="flex justify-end gap-2">
          <button className="px-4 py-2 rounded bg-slate-200" onClick={onClose}>取消</button>
          <button className="px-4 py-2 rounded bg-slate-800 text-white" onClick={save}>保存</button>
        </div>
      </div>
    </div>
  );
}

function Home({ user, onLogout }: { user: User; onLogout: () => void }) {
  const [cats, setCats] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [addOpen, setAddOpen] = useState<string | null>(null);
  const [editItem, setEditItem] = useState<{ catId: string; item: LinkItem } | null>(null);
  const [catNameModal, setCatNameModal] = useState<{ mode: "add" | "edit"; cat?: Category } | null>(null);
  const [catNameInput, setCatNameInput] = useState("");
  const [confirmState, setConfirmState] = useState<{ msg: string; onYes: () => void } | null>(null);
  const [manage, setManage] = useState(false);
  const [siteResults, setSiteResults] = useState<LinkItem[]>([]);
  const [colorPicker, setColorPicker] = useState<string | null>(null);
  const refresh = () => {
    setLoading(true);
    getCategories().then(r => setCats(r.data)).finally(() => setLoading(false));
  };
  useEffect(() => { refresh(); }, []);
  const addCategory = () => {
    setCatNameInput("");
    setCatNameModal({ mode: "add" });
  };
  const editCategoryName = (c: Category) => {
    setCatNameInput(c.name);
    setCatNameModal({ mode: "edit", cat: c });
  };
  const moveCategory = (c: Category, dir: -1 | 1) => {
    const idx = cats.findIndex(x => x.id === c.id);
    if (idx < 0) return;
    const newOrders = cats.map((x, i) => ({ id: x.id, sort_order: i }));
    const swapWith = idx + dir;
    if (swapWith < 0 || swapWith >= cats.length) return;
    const tmp = newOrders[idx].sort_order;
    newOrders[idx].sort_order = newOrders[swapWith].sort_order;
    newOrders[swapWith].sort_order = tmp;
    reorderCategories(newOrders).then(refresh);
  };
  const deleteCategoryAction = (c: Category) => {
    setConfirmState({
      msg: "确认删除分类及其导航项？",
      onYes: () => {
        deleteCategory(c.id).then(() => { setConfirmState(null); refresh(); });
      }
    });
  };
  const moveItem = (c: Category, it: LinkItem, dir: -1 | 1) => {
    const items = c.items;
    const idx = items.findIndex(x => x.id === it.id);
    if (idx < 0) return;
    const newOrders = items.map((x, i) => ({ id: x.id, sort_order: i }));
    const swapWith = idx + dir;
    if (swapWith < 0 || swapWith >= items.length) return;
    const tmp = newOrders[idx].sort_order;
    newOrders[idx].sort_order = newOrders[swapWith].sort_order;
    newOrders[swapWith].sort_order = tmp;
    reorderLinks(newOrders).then(refresh);
  };
  const onLogoutClick = () => { logout().then(onLogout); };
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <div className="w-full max-w-none mx-auto p-4 space-y-4">
        <div className="flex items-center justify-between">
          <div className="text-2xl font-semibold text-slate-800">极简导航</div>
          <div className="flex items-center gap-2">
            <button className={`px-3 py-2 rounded ${manage ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-800'}`} onClick={() => setManage(!manage)}>{manage ? "管理中" : "管理"}</button>
            {manage && <button className="px-3 py-2 rounded bg-indigo-600 text-white" onClick={addCategory}>添加分类</button>}
            <button className="px-3 py-2 rounded bg-slate-200" onClick={onLogoutClick}>退出</button>
          </div>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <div><EngineSearchBox /></div>
          <div><SiteSearchBox onResults={setSiteResults} /></div>
        </div>
        {siteResults.length > 0 && (
          <div className="bg-white rounded-2xl shadow p-4">
            <div className="grid xl:grid-cols-4 lg:grid-cols-3 md:grid-cols-2 grid-cols-1 gap-4">
              {siteResults.map(it => (
                <a key={it.id} className="border rounded-2xl p-4 hover:shadow-lg transition bg-gradient-to-br from-white to-indigo-50" href={it.url} target="_blank">
                  <div className="flex items-center gap-3 overflow-hidden">
                    <img src={iconUrl(it) || DEFAULT_ICON} onError={(e) => { (e.currentTarget as HTMLImageElement).src = DEFAULT_ICON; }} className="w-10 h-10 rounded" />
                    <div className="flex-1">
                      <div className="font-medium text-slate-800">{it.title}</div>
                      {it.description && <div className="text-xs line-clamp-2">{it.description}</div>}
                      <div className="text-xs truncate mt-1">{it.url}</div>
                    </div>
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}
        {loading ? (
          <div className="text-slate-600">加载中...</div>
        ) : (
          <div className="space-y-6">
            {cats.map((c, idx) => {
              const t = THEMES[idx % THEMES.length];
              return (
                <div key={c.id} className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className={"font-semibold px-3 py-1 rounded-full text-xl md:text-2xl text-black " + (c.card_bg_color ? "" : t.headerBg)} style={(function(){ const col=c.card_bg_color; const op=c.card_bg_opacity; if(!col||op==null) return undefined; const s=col.replace('#',''); const r=parseInt(s.substring(0,2),16); const g=parseInt(s.substring(2,4),16); const b=parseInt(s.substring(4,6),16); const a=Math.max(0,Math.min(1,Number(op))); return { backgroundColor: `rgba(${r}, ${g}, ${b}, ${a})` }; })()}>{c.name}</div>
                    {manage && (
                      <div className="flex gap-2 text-sm">
                        <button className="px-2 py-1 rounded bg-slate-200" onClick={() => moveCategory(c, -1)}>上移</button>
                        <button className="px-2 py-1 rounded bg-slate-200" onClick={() => moveCategory(c, 1)}>下移</button>
                        <button className="px-2 py-1 rounded bg-slate-600 text-white" onClick={() => editCategoryName(c)}>重命名</button>
                        <button className="px-2 py-1 rounded bg-red-600 text-white" onClick={() => deleteCategoryAction(c)}>删除</button>
                        <button className={"px-2 py-1 rounded text-white " + t.button} onClick={() => setAddOpen(c.id)}>添加导航</button>
                        <div className="relative">
                          <button className="px-2 py-1 rounded bg-slate-200" onClick={() => setSiteResults([])}>刷新</button>
                          <button className="px-2 py-1 rounded bg-slate-200" onClick={() => setColorPicker(colorPicker === c.id ? null : c.id)}>颜色</button>
                          {colorPicker === c.id && (
                            <div className="absolute right-0 mt-2 p-3 w-64 border rounded-xl bg-white shadow space-y-3">
                              <div className="text-sm text-slate-700">卡片背景色与透明度</div>
                              <input type="color" defaultValue={c.card_bg_color || "#ffffff"} onChange={e => updateCategory(c.id, { card_bg_color: e.target.value }).then(refresh)} />
                              <input type="range" min={0} max={100} step={5} defaultValue={Math.round(((c.card_bg_opacity ?? 1) as number) * 100)} onChange={e => updateCategory(c.id, { card_bg_opacity: Number(e.target.value) / 100 }).then(refresh)} />
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="grid xl:grid-cols-4 lg:grid-cols-3 md:grid-cols-2 grid-cols-1 gap-4">
                    {c.items.map(it => (
                      <ItemCard
                        key={it.id}
                        it={it}
                        onEdit={() => setEditItem({ catId: c.id, item: it })}
                        onDelete={() => {
                          setConfirmState({
                            msg: "确认删除该导航？",
                            onYes: () => { deleteLink(it.id).then(() => { setConfirmState(null); refresh(); }); }
                          });
                        }}
                        onMove={d => moveItem(c, it, d)}
                        showActions={manage}
                        theme={t}
                        bgColorStyle={(() => {
                          const col = c.card_bg_color;
                          const op = c.card_bg_opacity;
                          if (!col || op == null) return undefined;
                          const s = col.replace('#','');
                          const r = parseInt(s.substring(0,2),16);
                          const g = parseInt(s.substring(2,4),16);
                          const b = parseInt(s.substring(4,6),16);
                          const a = Math.max(0, Math.min(1, Number(op)));
                          return { backgroundColor: `rgba(${r}, ${g}, ${b}, ${a})` };
                        })()}
                      />
                    ))}
                  </div>
                  <AddEditItem
                    open={addOpen === c.id}
                    onClose={() => setAddOpen(null)}
                    categoryId={c.id}
                    onSaved={() => { setAddOpen(null); refresh(); }}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>
      {editItem && (
        <AddEditItem
          open={true}
          onClose={() => setEditItem(null)}
          categoryId={editItem.catId}
          initial={editItem.item}
          onSaved={() => { setEditItem(null); refresh(); }}
        />
      )}
      {catNameModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
          <div className="bg-white rounded-xl p-4 w-full max-w-sm space-y-3">
            <div className="text-lg font-semibold">{catNameModal.mode === "add" ? "新建分类" : "重命名分类"}</div>
            <input className="border rounded px-3 py-2 w-full" placeholder="分类名称" value={catNameInput} onChange={e => setCatNameInput(e.target.value)} />
            <div className="flex justify-end gap-2">
              <button className="px-4 py-2 rounded bg-slate-200" onClick={() => setCatNameModal(null)}>取消</button>
              <button className="px-4 py-2 rounded bg-slate-800 text-white" onClick={() => {
                const name = catNameInput.trim();
                if (!name) return;
                if (catNameModal.mode === "add") {
                  createCategory(name).then(() => { setCatNameModal(null); refresh(); });
                } else if (catNameModal.cat) {
                  updateCategory(catNameModal.cat.id, { name }).then(() => { setCatNameModal(null); refresh(); });
                }
              }}>保存</button>
            </div>
          </div>
        </div>
      )}
      {confirmState && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
          <div className="bg-white rounded-xl p-4 w-full max-w-sm space-y-3">
            <div className="text-lg font-semibold">提示</div>
            <div className="text-slate-700">{confirmState.msg}</div>
            <div className="flex justify-end gap-2">
              <button className="px-4 py-2 rounded bg-slate-200" onClick={() => setConfirmState(null)}>取消</button>
              <button className="px-4 py-2 rounded bg-red-600 text-white" onClick={() => confirmState.onYes()}>确认</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  return user ? <Home user={user} onLogout={() => setUser(null)} /> : <AuthGate onAuthed={setUser} />;
}
