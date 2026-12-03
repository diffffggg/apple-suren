import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeftRight,
  Check,
  Edit3,
  ExternalLink,
  Instagram,
  Lock,
  LogOut,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  RotateCcw,
  Send,
  ShieldCheck,
  Smartphone,
  Trash2,
  X,
  Zap,
} from "lucide-react";
import { Intro3D } from "./Intro3D.jsx";

const SUPABASE_URL = "https://supabase.co";
const SUPABASE_KEY = "sb_publishable_bdtwJxILGY_faWX636qitg_6-CH1noR";

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { persistSession: true, autoRefreshToken: true },
  global: { headers: { "Cache-Control": "no-store" } },
});

const CATEGORIES = ["iPhone", "Samsung", "AirPods", "Чехлы", "Зарядные устройства"];

const DEFAULT_SETTINGS = {
  shop_name: "Apple Suren",
  phone: "+7 (918) 034-99-59",
  telegram: "Suren_700",
  whatsapp: "79180349959",
  instagram: "https://instagram.com",
  address: "Самовывоз из магазина",
  hours: "Ежедневно с 10:00 до 21:00",
};

const DEMO_PRODUCTS = [
  {
    id: "demo-1",
    title: "iPhone 16 Pro Max",
    category: "iPhone",
    base_price: 118990,
    colors: [
      { name: "Natural Titanium", hex: "#C2BCB2", delta: 0 },
      { name: "Desert Titanium", hex: "#D4B89E", delta: 2000 },
      { name: "Black Titanium", hex: "#2C2C2E", delta: 0 },
    ],
    storages: [
      { size: "256 ГБ", delta: 0 },
      { size: "512 ГБ", delta: 18000 },
      { size: "1 ТБ", delta: 36000 },
    ],
    description: "Новый, запечатанный. Проверка по серийному номеру до оплаты.",
    show_description: true,
    stock_status: "in_stock",
    image_url: "https://cdn-apple.com",
  },
  {
    id: "demo-2",
    title: "Samsung Galaxy S25 Ultra",
    category: "Samsung",
    base_price: 104990,
    colors: [
      { name: "Titanium Silverblue", hex: "#9EB0C2", delta: 0 },
      { name: "Titanium Black", hex: "#222224", delta: 0 },
    ],
    storages: [
      { size: "256 ГБ", delta: 0 },
      { size: "512 ГБ", delta: 12000 },
    ],
    description: "Оригинал, проверка по IMEI. Помощь с переносом данных со старого телефона.",
    show_description: true,
    stock_status: "in_stock",
    image_url: "https://samsung.com",
  },
  {
    id: "demo-3",
    title: "AirPods Pro 2 (USB-C)",
    category: "AirPods",
    base_price: 21990,
    colors: [{ name: "White", hex: "#F5F5F7", delta: 0 }],
    storages: [],
    description: "Оригинальные наушники с активным шумоподавлением и MagSafe кейсом.",
    show_description: true,
    stock_status: "in_stock",
    image_url: "https://cdn-apple.com",
  },
  {
    id: "demo-4",
    title: "Чехол MagSafe Silicone Case",
    category: "Чехлы",
    base_price: 3990,
    colors: [
      { name: "Black", hex: "#1D1D1F", delta: 0 },
      { name: "Storm Blue", hex: "#3A506B", delta: 0 },
    ],
    storages: [],
    description: "",
    show_description: false,
    stock_status: "in_stock",
    image_url: "https://cdn-apple.com",
  },
  {
    id: "demo-5",
    title: "Адаптер питания Apple 20W USB-C",
    category: "Зарядные устройства",
    base_price: 2490,
    colors: [{ name: "White", hex: "#F5F5F7", delta: 0 }],
    storages: [],
    description: "Оригинальный блок быстрой зарядки.",
    show_description: true,
    stock_status: "pre_order",
    image_url: "https://cdn-apple.com",
  },
];

const formatPrice = (num) => new Intl.NumberFormat("ru-RU").format(Number(num) || 0);

const STATUS_BADGES = {
  in_stock: { label: "В наличии", cls: "bg-emerald-500/10 text-emerald-700" },
  pre_order: { label: "Под заказ (привезем за 1 день)", cls: "bg-amber-500/10 text-amber-700" },
  out_of_stock: { label: "Нет в наличии", cls: "bg-zinc-500/10 text-zinc-600" },
};

export default function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [view, setView] = useState("store"); // store | admin
  const [session, setSession] = useState(null);

  const [products, setProducts] = useState([]);
  const [isDemo, setIsDemo] = useState(false);
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);

  const [activeCategory, setActiveCategory] = useState("Все");
  const [buyModal, setBuyModal] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [{ data: prodData }, { data: setData }] = await Promise.all([
        supabase.from("products").select("*").order("created_at", { ascending: false }),
        supabase.from("settings").select("*").limit(1).maybeSingle(),
      ]);

      if (prodData && prodData.length > 0) {
        setProducts(prodData);
        setIsDemo(false);
      } else {
        setProducts(DEMO_PRODUCTS);
        setIsDemo(true);
      }

      if (setData) {
        setSettings({ ...DEFAULT_SETTINGS, ...setData });
      }
    } catch {
      setProducts(DEMO_PRODUCTS);
      setIsDemo(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, sess) => {
      setSession(sess);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  const filteredProducts =
    activeCategory === "Все"
      ? products
      : products.filter((p) => p.category === activeCategory);

  const buildOrderLinks = (item) => {
    const parts = [item.title];
    if (item.color) parts.push(`цвет: ${item.color}`);
    if (item.storage) parts.push(`память: ${item.storage}`);
    const priceText = item.price ? ` за ${formatPrice(item.price)} ₽` : "";
    const text = encodeURIComponent(
      `Здравствуйте, ${settings.shop_name}! Интересует ${parts.join(", ")}${priceText}.`
    );
    const tgUser = (settings.telegram || "Suren_700").replace("@", "").trim();
    const waPhone = (settings.whatsapp || "79180349959").replace(/\D/g, "");
    return {
      tg: `https://t.me{tgUser}?text=${text}`,
      wa: `https://wa.me{waPhone}?text=${text}`,
    };
  };

  if (view === "admin") {
    return (
      <AdminPanel
        session={session}
        products={isDemo ? [] : products}
        settings={settings}
        onBack={() => {
          setView("store");
          loadData();
        }}
        onRefresh={loadData}
      />
    );
  }

  return (
    <div className="min-h-screen bg-white pb-20 text-[#1D1D1F] md:pb-0">
      <AnimatePresence>
        {showIntro && <Intro3D key="intro" onDone={() => setShowIntro(false)} />}
      </AnimatePresence>

      {/* Стеклянный хедер */}
      <header className="glass sticky top-0 z-40 border-b border-black/5">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:h-16 sm:px-6">
          <a href="#top" className="flex items-center gap-2 text-lg font-semibold tracking-tight">
            <Smartphone className="h-5 w-5 text-[#0071E3]" />
            <span>{settings.shop_name}</span>
          </a>

          <nav className="hidden items-center gap-6 text-sm text-[#86868B] md:flex">
            <a href="#catalog" className="transition hover:text-[#1D1D1F]">Каталог</a>
            <a href="#advantages" className="transition hover:text-[#1D1D1F]">Преимущества</a>
            <a href="#contacts" className="transition hover:text-[#1D1D1F]">Контакты</a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowIntro(true)}
              className="flex items-center gap-1.5 rounded-full bg-[#F5F5F7] px-3 py-1.5 text-xs font-medium text-[#1D1D1F] transition hover:bg-black/10"
              title="Повторить 3D-анимацию"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">3D-интро</span>
            </button>
            <button
              type="button"
              onClick={() =>
                setBuyModal({
                  title: "Консультация по подбору устройства",
                  color: "",
                  storage: "",
                  price: 0,
                })
              }
              className="rounded-full bg-[#0071E3] px-4 py-1.5 text-xs font-medium text-white transition hover:bg-[#0077ED] sm:text-sm"
            >
              Написать
            </button>
          </div>
        </div>
      </header>

      {/* Главный экран */}
      <section id="top" className="mx-auto max-w-6xl px-4 pb-10 pt-12 text-center sm:px-6 sm:pt-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <span className="inline-block rounded-full bg-[#F5F5F7] px-3.5 py-1 text-xs font-medium text-[#86868B]">
            Оригинальная техника Apple и Samsung
          </span>
          <h1 className="mx-auto mt-4 max-w-3xl text-4xl font-semibold tracking-tight text-[#1D1D1F] sm:text-6xl">
            {settings.shop_name}
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base text-[#86868B] sm:text-xl">
            Новые запечатанные устройства с проверкой по серийному номеру и IMEI до оплаты. Привезем любую модель за 1 день.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                        <a
              href="#catalog"
              className="rounded-full bg-[#0071E3] px-7 py-3 text-sm font-medium text-white transition hover:bg-[#0077ED]"
            >
              Смотреть каталог
            </a>

<button
type="button"
onClick={() =>
setBuyModal({
title: "Уточнить наличие модели",
color: "",
storage: "",
price: 0,
})
}
className="rounded-full bg-[#F5F5F7] px-7 py-3 text-sm font-medium text-[#1D1D1F] transition hover:bg-black/10"
>
Задать вопрос


</motion.div>
{/* Каталог */}
Каталог
{isDemo && (
Показаны демонстрационные карточки. Добавьте реальные товары в админ-панели внизу страницы.
)}
{/* Фильтр по 5 разделам */}

{["Все", ...CATEGORIES].map((cat) => (
<button
key={cat}
type="button"
onClick={() => setActiveCategory(cat)}
className={whitespace-nowrap rounded-full px-4 py-2 text-xs font-medium transition sm:text-sm ${ activeCategory === cat ? "bg-[#1D1D1F] text-white" : "bg-[#F5F5F7] text-[#1D1D1F] hover:bg-black/10" }}
>
{cat}

))}

{loading ? (

{[1, 2, 3].map((n) => (

))}

) : filteredProducts.length === 0 ? (

В этом разделе пока нет товаров. Напишите нам в Telegram или WhatsApp — привезем нужную модель за 1 день.

) : (

{filteredProducts.map((product) => (
<ProductCard
key={product.id}
product={product}
onBuy={(selection) => setBuyModal(selection)}
/>
))}

)}
{/* Bento-преимущества (без слова доставка и без гарантии) */}
Почему покупают у нас






100% оригинал с проверкой по серийному номеру
Сверяем серийный номер и IMEI на официальных сервисах Apple и Samsung при вас, до оплаты.
Привезем любую модель за 1 день
Нужного цвета или объема памяти нет в наличии — привезем под заказ уже завтра.
Помощь с настройкой и переносом данных
Перенесём фото, контакты и чаты со старого смартфона и поможем настроить новый.
Самовывоз из магазина
Заберите покупку лично в нашем магазине после спокойной распаковки и проверки устройства.
{/* Футер с контактами */}



{settings.shop_name}
{settings.address} • {settings.hours}
<a
href={tel:${(settings.phone || "").replace(/[^\d+]/g, "")}}
className="mt-3 inline-flex items-center gap-2 text-lg font-semibold text-[#0071E3]"
>

{settings.phone}

<a
href={https://t.me{(settings.telegram || "Suren_700").replace("@", "")}}
target="_blank"
rel="noreferrer"
className="inline-flex items-center gap-2 rounded-full bg-[#0071E3] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#0077ED]"
>

Telegram

<a
href={https://wa.me{(settings.whatsapp || "79180349959").replace(/\D/g, "")}}
target="_blank"
rel="noreferrer"
className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-sm font-medium text-white transition hover:opacity-90"
>

WhatsApp

{settings.instagram && (


Instagram*

)}

          <div className="mt-8 flex flex-col justify-between gap-4 border-t border-black/5 pt-6 text-xs text-[#86868B] sm:flex-row sm:items-center">
            <p>*Instagram принадлежит компании Meta, признанной экстремистской организацией и запрещенной на территории РФ.</p>

<button
type="button"
onClick={() => setView("admin")}
className="inline-flex items-center gap-1.5 self-start text-[#86868B] transition hover:text-[#1D1D1F] sm:self-auto"
>

Панель управления



{/* Нижняя стеклянная панель для смартфонов */}
<div
className="glass fixed inset-x-3 bottom-3 z-40 flex items-center justify-between rounded-full px-3 py-2 shadow-lg md:hidden"
style={{ marginBottom: "env(safe-area-inset-bottom)" }}
>

{["Все", ...CATEGORIES].map((cat) => (
<button
key={cat}
type="button"
onClick={() => {
setActiveCategory(cat);
document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
}}
className={whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium ${ activeCategory === cat ? "bg-[#1D1D1F] text-white" : "text-[#1D1D1F]" }}
>
{cat}

))}

<button
type="button"
onClick={() =>
setBuyModal({ title: "Консультация", color: "", storage: "", price: 0 })
}
className="shrink-0 rounded-full bg-[#0071E3] px-3.5 py-1.5 text-xs font-medium text-white"
>
Чат

{/* Модальное окно / нижняя шторка iOS покупки в 1 клик */}

{buyModal && (
<motion.div
initial={{ opacity: 0 }}
animate={{ opacity: 1 }}
exit={{ opacity: 0 }}
onClick={() => setBuyModal(null)}
className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 backdrop-blur-sm sm:items-center sm:p-4"
>
<motion.div
initial={{ y: 80, opacity: 0 }}
animate={{ y: 0, opacity: 1 }}
exit={{ y: 80, opacity: 0 }}
onClick={(e) => e.stopPropagation()}
className="w-full max-w-md rounded-t-[28px] bg-white p-6 shadow-2xl sm:rounded-[28px]"
>



Оформление в 1 клик

{buyModal.title}
{(buyModal.color || buyModal.storage) && (
{[buyModal.color, buyModal.storage].filter(Boolean).join(" • ")}
)}
{buyModal.price > 0 && (
{formatPrice(buyModal.price)} ₽
)}

<button
type="button"
onClick={() => setBuyModal(null)}
className="rounded-full bg-[#F5F5F7] p-2 text-[#86868B] hover:text-[#1D1D1F]"
>


Выберите удобный мессенджер — модель и параметры подставятся в сообщение автоматически:
Написать в Telegram



Написать в WhatsApp


</motion.div>
</motion.div>
)}


);
}
function ProductCard({ product, onBuy }) {
const colors = Array.isArray(product.colors) ? product.colors : [];
const storages = Array.isArray(product.storages) ? product.storages : [];
const [selectedColorIdx, setSelectedColorIdx] = useState(0);
const [selectedStorageIdx, setSelectedStorageIdx] = useState(0);
const activeColor = colors[selectedColorIdx] || null;
const activeStorage = storages[selectedStorageIdx] || null;
const finalPrice =
Number(product.base_price || 0) +
Number(activeColor?.delta || 0) +
Number(activeStorage?.delta || 0);
const badge = STATUS_BADGES[product.stock_status] || STATUS_BADGES.in_stock;
return (
<motion.article
initial={{ opacity: 0, y: 20 }}
whileInView={{ opacity: 1, y: 0 }}
viewport={{ once: true }}
className="flex flex-col justify-between rounded-[28px] bg-[#F5F5F7] p-6 transition hover:shadow-md"
>


{product.category}
<span className={rounded-full px-2.5 py-1 text-[11px] font-medium ${badge.cls}}>
{badge.label}

{product.image_url ? (

) : (

)}
{product.title}
{product.show_description && product.description && (
{product.description}
)}
{colors.length > 0 && (


Цвет: {activeColor?.name}


{colors.map((c, idx) => (
<button
key={${c.name}-${idx}}
type="button"
onClick={() => setSelectedColorIdx(idx)}
className={h-7 w-7 rounded-full border transition ${ selectedColorIdx === idx ? "scale-110 ring-2 ring-[#0071E3] ring-offset-2" : "border-black/15" }}
style={{ backgroundColor: c.hex || "#1D1D1F" }}
title={c.name}
/>
))}


)}
{storages.length > 0 && (

Память:

{storages.map((s, idx) => (
<button
key={${s.size}-${idx}}
type="button"
onClick={() => setSelectedStorageIdx(idx)}
className={rounded-xl px-3 py-1.5 text-xs font-medium transition ${ selectedStorageIdx === idx ? "bg-[#1D1D1F] text-white" : "bg-white text-[#1D1D1F] hover:bg-black/5" }}
>
{s.size}

))}


)}
Цена
{formatPrice(finalPrice)} ₽
<button
type="button"
onClick={() =>
onBuy({
title: product.title,
color: activeColor?.name || "",
storage: activeStorage?.size || "",
price: finalPrice,
})
}
className="rounded-full bg-[#0071E3] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#0077ED]"
>
{product.stock_status === "out_of_stock" ? "Уточнить" : "Купить"}


</motion.article>
);
}
function AdminPanel({ session, products, settings, onBack, onRefresh }) {
const [email, setEmail] = useState("");
const [password, setPassword] = useState("");
const [authError, setAuthError] = useState("");
const [authLoading, setAuthLoading] = useState(false);
const [tab, setTab] = useState("products");
const [saving, setSaving] = useState(false);
// Поля нового/редактируемого товара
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
// Контакты
const [shopForm, setShopForm] = useState(settings);
useEffect(() => {
setShopForm(settings);
}, [settings]);
const handleLogin = async (e) => {
e.preventDefault();
setAuthLoading(true);
setAuthError("");
const { error } = await supabase.auth.signInWithPassword({
email: email.trim(),
password,
});
if (error) setAuthError("Неверный email или пароль");
setAuthLoading(false);
};
const parseColors = (raw) =>
raw
.split(",")
.map((part) => part.trim())
.filter(Boolean)
.map((part) => {
const [name, hex, delta] = part.split(":").map((s) => s.trim());
return { name: name || "Standard", hex: hex || "#1D1D1F", delta: Number(delta) || 0 };
});
const parseStorages = (raw) =>
raw
.split(",")
.map((part) => part.trim())
.filter(Boolean)
.map((part) => {
const [size, delta] = part.split(":").map((s) => s.trim());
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
setColorsText(
(p.colors || []).map((c) => ${c.name}:${c.hex}:${c.delta || 0}).join(", ")
);
setStoragesText(
(p.storages || []).map((s) => ${s.size}:${s.delta || 0}).join(", ")
);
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
if (editId) {
await supabase.from("products").update(payload).eq("id", editId);
} else {
await supabase.from("products").insert([payload]);
}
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
if (existing?.id) {
await supabase.from("settings").update(shopForm).eq("id", existing.id);
} else {
await supabase.from("settings").insert([shopForm]);
}
await onRefresh();
setSaving(false);
alert("Контакты сохранены!");
};
if (!session) {
return (


Вход в админ-панель
{settings.shop_name}
<input
type="email"
required
placeholder="Email администратора"
value={email}
onChange={(e) => setEmail(e.target.value)}
className="h-12 w-full rounded-2xl border border-black/10 px-4 text-sm outline-none focus:border-[#0071E3]"
/>
<input
type="password"
required
placeholder="Пароль"
value={password}
onChange={(e) => setPassword(e.target.value)}
className="h-12 w-full rounded-2xl border border-black/10 px-4 text-sm outline-none focus:border-[#0071E3]"
/>
{authError && {authError}}
{authLoading ? "Входим..." : "Войти"}
← Вернуться на сайт



);
}
return (
← На сайт

Админ-панель
<button
type="button"
onClick={() => supabase.auth.signOut()}
className="inline-flex items-center gap-1 text-xs text-[#86868B] hover:text-red-600"
>

Выйти


<button
type="button"
onClick={() => setTab("products")}
className={h-11 rounded-xl text-sm font-medium transition ${ tab === "products" ? "bg-white text-[#1D1D1F] shadow-sm" : "text-[#86868B]" }}
>
Товары ({products.length})

<button
type="button"
onClick={() => setTab("contacts")}
className={h-11 rounded-xl text-sm font-medium transition ${ tab === "contacts" ? "bg-white text-[#1D1D1F] shadow-sm" : "text-[#86868B]" }}
>
Контакты магазина

{tab === "products" ? (




{editId ? "Редактировать товар" : "Добавить новый товар"}

{editId && (

Отмена

)}
<input
type="text"
required
placeholder="Название (например, iPhone 16 Pro)"
value={title}
onChange={(e) => setTitle(e.target.value)}
className="h-12 rounded-2xl border border-black/10 px-4 text-sm outline-none focus:border-[#0071E3]"
/>
<select
value={category}
onChange={(e) => setCategory(e.target.value)}
className="h-12 rounded-2xl border border-black/10 bg-white px-4 text-sm outline-none focus:border-[#0071E3]"
>
{CATEGORIES.map((c) => (
{c}
))}

<input
type="number"
required
placeholder="Базовая цена в ₽ (например, 99990)"
value={basePrice}
onChange={(e) => setBasePrice(e.target.value)}
className="h-12 rounded-2xl border border-black/10 px-4 text-sm outline-none focus:border-[#0071E3]"
/>
<select
value={stockStatus}
onChange={(e) => setStockStatus(e.target.value)}
className="h-12 rounded-2xl border border-black/10 bg-white px-4 text-sm outline-none focus:border-[#0071E3]"
>
В наличии
Под заказ (привезем за 1 день)
Нет в наличии

<input
type="url"
placeholder="Ссылка на фото товара (https://...)"
value={imageUrl}
onChange={(e) => setImageUrl(e.target.value)}
className="h-12 w-full rounded-2xl border border-black/10 px-4 text-sm outline-none focus:border-[#0071E3]"
/>
<input
type="text"
placeholder="Цвета (формат: Black:#1D1D1F:0, Silver:#D1D1D6:2000) — необязательно"
value={colorsText}
onChange={(e) => setColorsText(e.target.value)}
className="h-12 w-full rounded-2xl border border-black/10 px-4 text-sm outline-none focus:border-[#0071E3]"
/>
<input
type="text"
placeholder="Память (формат: 256 ГБ:0, 512 ГБ:15000) — оставьте пустым для чехлов/зарядок"
value={storagesText}
onChange={(e) => setStoragesText(e.target.value)}
className="h-12 w-full rounded-2xl border border-black/10 px-4 text-sm outline-none focus:border-[#0071E3]"
/>
<textarea
rows={2}
placeholder="Описание товара (необязательно)"
value={description}
onChange={(e) => setDescription(e.target.value)}
className="w-full rounded-2xl border border-black/10 p-4 text-sm outline-none focus:border-[#0071E3]"
/>
{editId ?  : }
{saving ? "Сохраняем..." : editId ? "Сохранить изменения" : "Добавить в каталог"}

{/* Список товаров в админке */}

{products.map((p) => (


{p.category}
{p.title}

<input
type="number"
defaultValue={p.base_price}
onBlur={(e) => {
const val = Number(e.target.value);
if (val && val !== p.base_price) quickUpdateProduct(p.id, { base_price: val });
}}
className="h-9 w-28 rounded-xl border border-black/10 px-2.5 text-sm font-medium"
/>
<select
value={p.stock_status}
onChange={(e) => quickUpdateProduct(p.id, { stock_status: e.target.value })}
className="h-9 rounded-xl border border-black/10 bg-white px-2.5 text-xs"
>
В наличии
Под заказ (1 день)
Нет в наличии


<button
type="button"
onClick={() => startEdit(p)}
className="rounded-xl bg-[#F5F5F7] p-2.5 text-[#1D1D1F] hover:bg-black/10"
title="Редактировать"
>


<button
type="button"
onClick={() => deleteProduct(p.id)}
className="rounded-xl bg-red-500/10 p-2.5 text-red-600 hover:bg-red-500/20"
title="Удалить"
>




))}


) : (

Контакты и данные магазина
{[
["shop_name", "Название магазина"],
["phone", "Телефон для звонков"],
["telegram", "Telegram (без @, например Suren_700)"],
["whatsapp", "WhatsApp (только цифры, например 79180349959)"],
["instagram", "Ссылка на Instagram"],
["address", "Адрес / точка самовывоза"],
["hours", "Режим работы"],
].map(([key, label]) => (
{label}
<input
type="text"
value={shopForm[key] || ""}
onChange={(e) => setShopForm({ ...shopForm, [key]: e.target.value })}
className="mt-1 h-11 w-full rounded-2xl border border-black/10 px-4 text-sm outline-none focus:border-[#0071E3]"
/>

))}

{saving ? "Сохраняем..." : "Сохранить контакты"}


)}


);
}
