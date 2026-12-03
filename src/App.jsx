import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeftRight,
  Instagram,
  Lock,
  MapPin,
  MessageCircle,
  Phone,
  RotateCcw,
  Send,
  ShieldCheck,
  Smartphone,
  X,
  Zap,
} from "lucide-react";
import { Intro3D } from "./Intro3D.jsx";
import { AdminPanel } from "./AdminPanel.jsx";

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
];

const formatPrice = (num) => new Intl.NumberFormat("ru-RU").format(Number(num) || 0);

const STATUS_BADGES = {
  in_stock: { label: "В наличии", cls: "bg-emerald-500/10 text-emerald-700" },
  pre_order: { label: "Под заказ (привезем за 1 день)", cls: "bg-amber-500/10 text-amber-700" },
  out_of_stock: { label: "Нет в наличии", cls: "bg-zinc-500/10 text-zinc-600" },
};
export default function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [view, setView] = useState("store");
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
      if (setData) setSettings({ ...DEFAULT_SETTINGS, ...setData });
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
    const { data: listener } = supabase.auth.onAuthStateChange((_e, sess) => setSession(sess));
    return () => listener.subscription.unsubscribe();
  }, []);

  const filteredProducts =
    activeCategory === "Все" ? products : products.filter((p) => p.category === activeCategory);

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
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">3D-интро</span>
            </button>
            <button
              type="button"
              onClick={() => setBuyModal({ title: "Консультация", color: "", storage: "", price: 0 })}
              className="rounded-full bg-[#0071E3] px-4 py-1.5 text-xs font-medium text-white transition hover:bg-[#0077ED] sm:text-sm"
            >
              Написать
            </button>
          </div>
        </div>
      </header>

      <section id="top" className="mx-auto max-w-6xl px-4 pb-10 pt-12 text-center sm:px-6 sm:pt-20">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
          <span className="inline-block rounded-full bg-[#F5F5F7] px-3.5 py-1 text-xs font-medium text-[#86868B]">
            Оригинальная техника Apple и Samsung
          </span>
          <h1 className="mx-auto mt-4 max-w-3xl text-4xl font-semibold tracking-tight sm:text-6xl">
            {settings.shop_name}
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base text-[#86868B] sm:text-xl">
            Новые запечатанные устройства с проверкой по серийному номеру и IMEI до оплаты. Привезем любую модель за 1 день.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a href="#catalog" className="rounded-full bg-[#0071E3] px-7 py-3 text-sm font-medium text-white transition hover:bg-[#0077ED]">
              Смотреть каталог
            </a>
            <button
              type="button"
              onClick={() => setBuyModal({ title: "Уточнить наличие модели", color: "", storage: "", price: 0 })}
              className="rounded-full bg-[#F5F5F7] px-7 py-3 text-sm font-medium text-[#1D1D1F] transition hover:bg-black/10"
            >
              Задать вопрос
            </button>
          </div>
        </motion.div>
      </section>

      <section id="catalog" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-10 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Каталог</h2>
            {isDemo && (
              <p className="mt-1 text-xs text-[#86868B]">
                Показаны демо-карточки. Добавьте реальные товары в админ-панели внизу страницы.
              </p>
            )}
          </div>
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
            {["Все", ...CATEGORIES].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`whitespace-nowrap rounded-full px-4 py-2 text-xs font-medium transition sm:text-sm ${
                  activeCategory === cat ? "bg-[#1D1D1F] text-white" : "bg-[#F5F5F7] text-[#1D1D1F] hover:bg-black/10"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
        {loading ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-96 animate-pulse rounded-[28px] bg-[#F5F5F7]" />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="mt-8 rounded-[28px] bg-[#F5F5F7] p-12 text-center text-sm text-[#86868B]">
            В этом разделе пока нет товаров. Напишите нам — привезем нужную модель за 1 день.
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} onBuy={(sel) => setBuyModal(sel)} />
            ))}
          </div>
        )}
      </section>

      <section id="advantages" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-14 sm:px-6">
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Почему покупают у нас</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-12">
          <div className="flex flex-col justify-between rounded-[28px] bg-[#F5F5F7] p-7 md:col-span-7 md:p-9">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white shadow-sm">
              <ShieldCheck className="h-6 w-6 text-[#0071E3]" />
            </span>
            <div className="mt-8">
              <h3 className="text-xl font-semibold sm:text-2xl">100% оригинал с проверкой по серийному номеру</h3>
              <p className="mt-2 text-sm text-[#86868B] sm:text-base">
                Сверяем серийный номер и IMEI на официальных сервисах Apple и Samsung при вас, до оплаты.
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-[28px] bg-[#F5F5F7] p-7 md:col-span-5 md:p-9">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white shadow-sm">
              <Zap className="h-6 w-6 text-[#0071E3]" />
            </span>
            <div className="mt-8">
              <h3 className="text-xl font-semibold sm:text-2xl">Привезем любую модель за 1 день</h3>
              <p className="mt-2 text-sm text-[#86868B] sm:text-base">
                Нужного цвета или объема памяти нет в наличии — привезем под заказ уже завтра.
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-[28px] bg-[#F5F5F7] p-7 md:col-span-5 md:p-9">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white shadow-sm">
              <ArrowLeftRight className="h-6 w-6 text-[#0071E3]" />
            </span>
            <div className="mt-8">
              <h3 className="text-xl font-semibold sm:text-2xl">Помощь с настройкой и переносом данных</h3>
              <p className="mt-2 text-sm text-[#86868B] sm:text-base">
                Перенесём фото, контакты и чаты со старого смартфона и поможем настроить новый.
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-[28px] bg-[#F5F5F7] p-7 md:col-span-7 md:p-9">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white shadow-sm">
              <MapPin className="h-6 w-6 text-[#0071E3]" />
            </span>
            <div className="mt-8">
              <h3 className="text-xl font-semibold sm:text-2xl">Самовывоз из магазина</h3>
              <p className="mt-2 text-sm text-[#86868B] sm:text-base">
                Заберите покупку лично в нашем магазине после спокойной распаковки и проверки устройства.
              </p>
            </div>
          </div>
        </div>
      </section>
      <footer id="contacts" className="border-t border-black/5 bg-[#F5F5F7] px-4 py-12 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
            <div>
              <p className="text-xl font-semibold">{settings.shop_name}</p>
              <p className="mt-1 text-sm text-[#86868B]">{settings.address} • {settings.hours}</p>
              <a href={`tel:${(settings.phone || "").replace(/[^\d+]/g, "")}`} className="mt-3 inline-flex items-center gap-2 text-lg font-semibold text-[#0071E3]">
                <Phone className="h-4 w-4" />
                {settings.phone}
              </a>
            </div>
            <div className="flex flex-wrap gap-3">
              <a href={`https://t.me{(settings.telegram || "Suren_700").replace("@", "")}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#0071E3] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#0077ED]">
                <Send className="h-4 w-4" />
                Telegram
              </a>
              <a href={`https://wa.me{(settings.whatsapp || "79180349959").replace(/\D/g, "")}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-sm font-medium text-white transition hover:opacity-90">
                <MessageCircle className="h-4 w-4" />
                WhatsApp
              </a>
              {settings.instagram && (
                <a href={settings.instagram} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-medium text-[#1D1D1F] shadow-sm transition hover:bg-black/5">
                  <Instagram className="h-4 w-4" />
                  Instagram*
                </a>
              )}
            </div>
          </div>
          <div className="mt-8 flex flex-col justify-between gap-4 border-t border-black/5 pt-6 text-xs text-[#86868B] sm:flex-row sm:items-center">
            <p>*Instagram принадлежит компании Meta, признанной экстремистской организацией и запрещенной на территории РФ.</p>
            <button type="button" onClick={() => setView("admin")} className="inline-flex items-center gap-1.5 self-start text-[#86868B] transition hover:text-[#1D1D1F] sm:self-auto">
              <Lock className="h-3.5 w-3.5" />
              Панель управления
            </button>
          </div>
        </div>
      </footer>

      <div className="glass fixed inset-x-3 bottom-3 z-40 flex items-center justify-between rounded-full px-3 py-2 shadow-lg md:hidden" style={{ marginBottom: "env(safe-area-inset-bottom)" }}>
        <div className="no-scrollbar flex gap-1 overflow-x-auto pr-2">
          {["Все", ...CATEGORIES].map((cat) => (
            <button key={cat} type="button" onClick={() => { setActiveCategory(cat); document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" }); }} className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium ${activeCategory === cat ? "bg-[#1D1D1F] text-white" : "text-[#1D1D1F]"}`}>
              {cat}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => setBuyModal({ title: "Консультация", color: "", storage: "", price: 0 })} className="shrink-0 rounded-full bg-[#0071E3] px-3.5 py-1.5 text-xs font-medium text-white">
          Чат
        </button>
      </div>

      <AnimatePresence>
        {buyModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setBuyModal(null)} className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 backdrop-blur-sm sm:items-center sm:p-4">
            <motion.div initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 80, opacity: 0 }} onClick={(e) => e.stopPropagation()} className="w-full max-w-md rounded-t-[28px] bg-white p-6 shadow-2xl sm:rounded-[28px]">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="text-xs font-medium uppercase tracking-wider text-[#86868B]">Оформление в 1 клик</span>
                  <h3 className="mt-1 text-xl font-semibold">{buyModal.title}</h3>
                  {(buyModal.color || buyModal.storage) && <p className="mt-1 text-sm text-[#86868B]">{[buyModal.color, buyModal.storage].filter(Boolean).join(" • ")}</p>}
                  {buyModal.price > 0 && <p className="mt-2 text-2xl font-semibold">{formatPrice(buyModal.price)} ₽</p>}
                </div>
                <button type="button" onClick={() => setBuyModal(null)} className="rounded-full bg-[#F5F5F7] p-2 text-[#86868B] hover:text-[#1D1D1F]"><X className="h-5 w-5" /></button>
              </div>
              <p className="mt-4 text-sm text-[#86868B]">Выберите удобный мессенджер — модель и параметры подставятся в сообщение автоматически:</p>
              <div className="mt-5 grid gap-3">
                <a href={buildOrderLinks(buyModal).tg} target="_blank" rel="noreferrer" className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-[#0071E3] text-sm font-semibold text-white transition hover:bg-[#0077ED]"><Send className="h-4 w-4" />Написать в Telegram</a>
                <a href={buildOrderLinks(buyModal).wa} target="_blank" rel="noreferrer" className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-[#25D366] text-sm font-semibold text-white transition hover:opacity-90"><MessageCircle className="h-4 w-4" />Написать в WhatsApp</a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ProductCard({ product, onBuy }) {
  const colors = Array.isArray(product.colors) ? product.colors : [];
  const storages = Array.isArray(product.storages) ? product.storages : [];
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [selectedStorageIdx, setSelectedStorageIdx] = useState(0);
  const activeColor = colors[selectedColorIdx] || null;
  const activeStorage = storages[selectedStorageIdx] || null;
  const finalPrice = Number(product.base_price || 0) + Number(activeColor?.delta || 0) + Number(activeStorage?.delta || 0);
  const badge = STATUS_BADGES[product.stock_status] || STATUS_BADGES.in_stock;

  return (
    <motion.article initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="flex flex-col justify-between rounded-[28px] bg-[#F5F5F7] p-6 transition hover:shadow-md">
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-[#86868B]">{product.category}</span>
          <span className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${badge.cls}`}>{badge.label}</span>
        </div>
        <div className="my-5 flex h-48 items-center justify-center rounded-2xl bg-white p-4">
          {product.image_url ? <img src={product.image_url} alt={product.title} className="max-h-full max-w-full object-contain" loading="lazy" /> : <Smartphone className="h-14 w-14 text-black/15" />}
        </div>
        <h3 className="text-xl font-semibold tracking-tight">{product.title}</h3>
        {product.show_description && product.description && <p className="mt-2 text-xs leading-relaxed text-[#86868B] sm:text-sm">{product.description}</p>}
        {colors.length > 0 && (
          <div className="mt-4">
            <span className="text-xs text-[#86868B]">Цвет: <strong className="font-medium text-[#1D1D1F]">{activeColor?.name}</strong></span>
            <div className="mt-2 flex flex-wrap gap-2">
              {colors.map((c, idx) => (
                <button key={`${c.name}-${idx}`} type="button" onClick={() => setSelectedColorIdx(idx)} className={`h-7 w-7 rounded-full border transition ${selectedColorIdx === idx ? "scale-110 ring-2 ring-[#0071E3] ring-offset-2" : "border-black/15"}`} style={{ backgroundColor: c.hex || "#1D1D1F" }} title={c.name} />
              ))}
            </div>
          </div>
        )}
        {storages.length > 0 && (
          <div className="mt-4">
            <span className="text-xs text-[#86868B]">Память:</span>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {storages.map((s, idx) => (
                <button key={`${s.size}-${idx}`} type="button" onClick={() => setSelectedStorageIdx(idx)} className={`rounded-xl px-3 py-1.5 text-xs font-medium transition ${selectedStorageIdx === idx ? "bg-[#1D1D1F] text-white" : "bg-white text-[#1D1D1F] hover:bg-black/5"}`}>
                  {s.size}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
      <div className="mt-6 flex items-center justify-between gap-3 border-t border-black/5 pt-4">
        <div>
          <span className="text-xs text-[#86868B]">Цена</span>
          <p className="text-xl font-semibold">{formatPrice(finalPrice)} ₽</p>
        </div>
        <button type="button" onClick={() => onBuy({ title: product.title, color: activeColor?.name || "", storage: activeStorage?.size || "", price: finalPrice })} className="rounded-full bg-[#0071E3] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#0077ED]">
          {product.stock_status === "out_of_stock" ? "Уточнить" : "Купить"}
        </button>
      </div>
    </motion.article>
  );
}
