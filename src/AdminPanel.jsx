import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { Check, Edit3, LogOut, Plus, Trash2 } from "lucide-react";

const supabase = createClient(
  "https://supabase.co",
  "sb_publishable_bdtwJxILGY_faWX636qitg_6-CH1noR"
);

const CATEGORIES = ["iPhone", "Samsung", "AirPods", "Чехлы", "Зарядные устройства"];

export function AdminPanel({ session, products, settings, onBack, onRefresh }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [tab, setTab] = useState("products");
  const [saving, setSaving] = useState(false);

  const [editId, setEditId] = useState(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [basePrice, setBasePrice] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [colorsText, setColorsText] = useState("Natural Titanium:#C2BCB2:0, Black:#1D1D1F:0");
  const [storagesText, setStoragesText] = useState("256 ГБ:0, 512 ГБ:15000");
  const [description, setDescription] = useState("");
  const [showDescription, setShowDescription] = useState(true);
  const [stockStatus, setStockStatus] = useState("in_stock");
  const [shopForm, setShopForm] = useState(settings);

  useEffect(() => setShopForm(settings), [settings]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError("");
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) setAuthError("Неверный email или пароль");
    setAuthLoading(false);
  };

  const parseColors = (raw) =>
    raw.split(",").map((p) => p.trim()).filter(Boolean).map((p) => {
      const [name, hex, delta] = p.split(":").map((s) => s.trim());
      return { name: name || "Standard", hex: hex || "#1D1D1F", delta: Number(delta) || 0 };
    });

  const parseStorages = (raw) =>
    raw.split(",").map((p) => p.trim()).filter(Boolean).map((p) => {
      const [size, delta] = p.split(":").map((s) => s.trim());
      return { size, delta: Number(delta) || 0 };
    });

  const resetForm = () => {
    setEditId(null);
    setTitle("");
    setCategory(CATEGORIES[0]);
    setBasePrice("");
    setImageUrl("");
    setColorsText("");
    setStoragesText("");
    setDescription("");
    setShowDescription(true);
    setStockStatus("in_stock");
  };

  const startEdit = (p) => {
    setEditId(p.id);
    setTitle(p.title);
    setCategory(p.category || CATEGORIES[0]);
    setBasePrice(String(p.base_price || ""));
    setImageUrl(p.image_url || "");
    setColorsText((p.colors || []).map((c) => `${c.name}:${c.hex}:${c.delta || 0}`).join(", "));
    setStoragesText((p.storages || []).map((s) => `${s.size}:${s.delta || 0}`).join(", "));
    setDescription(p.description || "");
    setShowDescription(Boolean(p.show_description));
    setStockStatus(p.stock_status || "in_stock");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const saveProduct = async (e) => {
    e.preventDefault();
    if (!title.trim() || !basePrice) return;
    setSaving(true);
    const payload = {
      title: title.trim(),
      category,
      base_price: Number(basePrice),
      image_url: imageUrl.trim(),
      colors: parseColors(colorsText),
      storages: parseStorages(storagesText),
      description: description.trim(),
      show_description: showDescription,
      stock_status: stockStatus,
    };
    if (editId) await supabase.from("products").update(payload).eq("id", editId);
    else await supabase.from("products").insert([payload]);
    resetForm();
    await onRefresh();
    setSaving(false);
  };

  const quickUpdateProduct = async (id, patch) => {
    await supabase.from("products").update(patch).eq("id", id);
    await onRefresh();
  };

  const deleteProduct = async (id) => {
    if (!window.confirm("Удалить этот товар?")) return;
    await supabase.from("products").delete().eq("id", id);
    await onRefresh();
  };

  const saveSettings = async (e) => {
    e.preventDefault();
    setSaving(true);
    const { data: existing } = await supabase.from("settings").select("id").limit(1).maybeSingle();
    if (existing?.id) await supabase.from("settings").update(shopForm).eq("id", existing.id);
    else await supabase.from("settings").insert([shopForm]);
    await onRefresh();
    setSaving(false);
    alert("Контакты сохранены!");
  };
  if (!session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F5F7] px-4">
        <form onSubmit={handleLogin} className="w-full max-w-sm rounded-[28px] bg-white p-7 shadow-sm">
          <h1 className="text-2xl font-semibold">Вход в админ-панель</h1>
          <p className="mt-1 text-sm text-[#86868B]">{settings.shop_name}</p>
          <div className="mt-6 space-y-3">
            <input type="email" required placeholder="Email администратора" value={email} onChange={(e) => setEmail(e.target.value)} className="h-12 w-full rounded-2xl border border-black/10 px-4 text-sm outline-none focus:border-[#0071E3]" />
            <input type="password" required placeholder="Пароль" value={password} onChange={(e) => setPassword(e.target.value)} className="h-12 w-full rounded-2xl border border-black/10 px-4 text-sm outline-none focus:border-[#0071E3]" />
          </div>
          {authError && <p className="mt-3 text-xs text-red-600">{authError}</p>}
          <button type="submit" disabled={authLoading} className="mt-5 h-12 w-full rounded-2xl bg-[#0071E3] text-sm font-semibold text-white transition hover:bg-[#0077ED]">
            {authLoading ? "Входим..." : "Войти"}
          </button>
          <button type="button" onClick={onBack} className="mt-4 block w-full text-center text-xs text-[#86868B] hover:text-[#1D1D1F]">
            ← Вернуться на сайт
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F5F7] pb-16">
      <header className="glass sticky top-0 z-30 border-b border-black/5">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4">
          <button type="button" onClick={onBack} className="inline-flex items-center gap-1 text-sm font-medium text-[#0071E3]">← На сайт</button>
          <span className="text-sm font-semibold">Админ-панель</span>
          <button type="button" onClick={() => supabase.auth.signOut()} className="inline-flex items-center gap-1 text-xs text-[#86868B] hover:text-red-600">
            <LogOut className="h-4 w-4" /> Выйти
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-4 pt-5">
        <div className="grid grid-cols-2 gap-1 rounded-2xl bg-[#E8E8ED] p-1">
          <button type="button" onClick={() => setTab("products")} className={`h-11 rounded-xl text-sm font-medium transition ${tab === "products" ? "bg-white text-[#1D1D1F] shadow-sm" : "text-[#86868B]"}`}>
            Товары ({products.length})
          </button>
          <button type="button" onClick={() => setTab("contacts")} className={`h-11 rounded-xl text-sm font-medium transition ${tab === "contacts" ? "bg-white text-[#1D1D1F] shadow-sm" : "text-[#86868B]"}`}>
            Контакты магазина
          </button>
        </div>

        {tab === "products" ? (
          <div className="mt-5 space-y-6">
            <form onSubmit={saveProduct} className="space-y-4 rounded-[24px] bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">{editId ? "Редактировать товар" : "Добавить новый товар"}</h2>
                {editId && <button type="button" onClick={resetForm} className="text-xs text-[#0071E3]">Отмена</button>}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <input type="text" required placeholder="Название (например, iPhone 16 Pro)" value={title} onChange={(e) => setTitle(e.target.value)} className="h-12 rounded-2xl border border-black/10 px-4 text-sm outline-none focus:border-[#0071E3]" />
                <select value={category} onChange={(e) => setCategory(e.target.value)} className="h-12 rounded-2xl border border-black/10 bg-white px-4 text-sm outline-none focus:border-[#0071E3]">
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <input type="number" required placeholder="Базовая цена в ₽" value={basePrice} onChange={(e) => setBasePrice(e.target.value)} className="h-12 rounded-2xl border border-black/10 px-4 text-sm outline-none focus:border-[#0071E3]" />
                <select value={stockStatus} onChange={(e) => setStockStatus(e.target.value)} className="h-12 rounded-2xl border border-black/10 bg-white px-4 text-sm outline-none focus:border-[#0071E3]">
                  <option value="in_stock">В наличии</option>
                  <option value="pre_order">Под заказ (привезем за 1 день)</option>
                  <option value="out_of_stock">Нет в наличии</option>
                </select>
              </div>
              <input type="url" placeholder="Ссылка на фото товара (https://...)" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} className="h-12 w-full rounded-2xl border border-black/10 px-4 text-sm outline-none focus:border-[#0071E3]" />
              <input type="text" placeholder="Цвета (формат: Black:#1D1D1F:0, Silver:#D1D1D6:2000)" value={colorsText} onChange={(e) => setColorsText(e.target.value)} className="h-12 w-full rounded-2xl border border-black/10 px-4 text-sm outline-none focus:border-[#0071E3]" />
              <input type="text" placeholder="Память (формат: 256 ГБ:0, 512 ГБ:15000)" value={storagesText} onChange={(e) => setStoragesText(e.target.value)} className="h-12 w-full rounded-2xl border border-black/10 px-4 text-sm outline-none focus:border-[#0071E3]" />
              <textarea rows={2} placeholder="Описание товара (необязательно)" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full rounded-2xl border border-black/10 p-4 text-sm outline-none focus:border-[#0071E3]" />
              <label className="flex cursor-pointer items-center justify-between rounded-2xl bg-[#F5F5F7] px-4 py-3">
                <span className="text-sm font-medium">Показывать описание на сайте</span>
                <input type="checkbox" checked={showDescription} onChange={(e) => setShowDescription(e.target.checked)} className="h-5 w-5 accent-[#0071E3]" />
              </label>
              <button type="submit" disabled={saving} className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#0071E3] text-sm font-semibold text-white transition hover:bg-[#0077ED]">
                {editId ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                {saving ? "Сохраняем..." : editId ? "Сохранить изменения" : "Добавить в каталог"}
              </button>
            </form>

            <div className="space-y-3">
              {products.map((p) => (
                <div key={p.id} className="flex flex-col justify-between gap-3 rounded-[22px] bg-white p-4 shadow-sm sm:flex-row sm:items-center">
                  <div>
                    <span className="text-xs text-[#86868B]">{p.category}</span>
                    <h4 className="font-semibold">{p.title}</h4>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <input type="number" defaultValue={p.base_price} onBlur={(e) => { const val = Number(e.target.value); if (val && val !== p.base_price) quickUpdateProduct(p.id, { base_price: val }); }} className="h-9 w-28 rounded-xl border border-black/10 px-2.5 text-sm font-medium" />
                      <select value={p.stock_status} onChange={(e) => quickUpdateProduct(p.id, { stock_status: e.target.value })} className="h-9 rounded-xl border border-black/10 bg-white px-2.5 text-xs">
                        <option value="in_stock">В наличии</option>
                        <option value="pre_order">Под заказ (1 день)</option>
                        <option value="out_of_stock">Нет в наличии</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 self-end sm:self-center">
                    <button type="button" onClick={() => startEdit(p)} className="rounded-xl bg-[#F5F5F7] p-2.5 text-[#1D1D1F] hover:bg-black/10"><Edit3 className="h-4 w-4" /></button>
                    <button type="button" onClick={() => deleteProduct(p.id)} className="rounded-xl bg-red-500/10 p-2.5 text-red-600 hover:bg-red-500/20"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <form onSubmit={saveSettings} className="mt-5 space-y-3 rounded-[24px] bg-white p-5 shadow-sm">
            <h2 className="text-lg font-semibold">Контакты и данные магазина</h2>
            {[
              ["shop_name", "Название магазина"],
              ["phone", "Телефон для звонков"],
              ["telegram", "Telegram (без @, например Suren_700)"],
              ["whatsapp", "WhatsApp (только цифры, например 79180349959)"],
              ["instagram", "Ссылка на Instagram"],
              ["address", "Адрес / точка самовывоза"],
              ["hours", "Режим работы"],
            ].map(([key, label]) => (
              <div key={key}>
                <label className="text-xs text-[#86868B]">{label}</label>
                <input type="text" value={shopForm[key] || ""} onChange={(e) => setShopForm({ ...shopForm, [key]: e.target.value })} className="mt-1 h-11 w-full rounded-2xl border border-black/10 px-4 text-sm outline-none focus:border-[#0071E3]" />
              </div>
            ))}
            <button type="submit" disabled={saving} className="mt-2 h-12 w-full rounded-2xl bg-[#0071E3] text-sm font-semibold text-white transition hover:bg-[#0077ED]">
              {saving ? "Сохраняем..." : "Сохранить контакты"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
