import { useState } from 'react';
import {
  Menu,
  Bell,
  ShoppingBag,
  Newspaper,
  Mountain,
  Briefcase,
  Wrench,
  Users,
  Home,
  Search,
  Heart,
  User,
  Clock,
  ArrowRight,
  X,
  Globe,
  Maximize2,
  Smartphone,
} from 'lucide-react';
import { Logo } from './components/Logo';
import type { Lang } from './data/translations';
import { translations } from './data/translations';
import { NEWS_ITEMS, PRODUCTS, HOTELS, type Product } from './data/mockData';
import {
  MobileShoppingView,
  MobileNewsView,
  MobileTourismView,
  MobileProfileView,
  MobileAlertsView,
  type MobileCartItem,
  type MobileOrder,
  type MobileBooking,
} from './components/MobileViews';

type TabId = 'home' | 'search' | 'saved' | 'alerts' | 'profile';
type SubScreen = 'none' | 'shopping' | 'news' | 'tourism' | 'coming-soon';

export function App() {
  const [lang, setLang] = useState<Lang>('bn');
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [subScreen, setSubScreen] = useState<SubScreen>('none');
  const [comingSoonTitle, setComingSoonTitle] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [fullScreen, setFullScreen] = useState(false);

  // App interactive state
  const [cart, setCart] = useState<MobileCartItem[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>(['news-1']);
  const [searchQuery, setSearchQuery] = useState('');
  const [user, setUser] = useState<{ name: string; contact: string } | null>(null);
  const [orders, setOrders] = useState<MobileOrder[]>([]);
  const [bookings, setBookings] = useState<MobileBooking[]>([]);

  const t = translations[lang];

  const handleAddToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.product.id === product.id);
      if (existing) {
        return prev.map((c) =>
          c.product.id === product.id ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const handleUpdateQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) =>
          c.product.id === productId ? { ...c, quantity: c.quantity + delta } : c
        )
        .filter((c) => c.quantity > 0)
    );
  };

  const toggleSave = (id: string) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const categoryTiles = [
    {
      id: 'shopping',
      label: t.categories.shopping.title,
      bg: 'bg-[#E6F7EC]',
      icon: <ShoppingBag className="w-7 h-7 text-[#16A34A]" />,
      onClick: () => setSubScreen('shopping'),
    },
    {
      id: 'news',
      label: t.categories.news.title,
      bg: 'bg-[#E8F1FE]',
      icon: <Newspaper className="w-7 h-7 text-[#0284C7]" />,
      onClick: () => setSubScreen('news'),
    },
    {
      id: 'tourism',
      label: t.categories.tourism.title,
      bg: 'bg-[#E6F5EA]',
      icon: <Mountain className="w-7 h-7 text-[#15803D]" />,
      onClick: () => setSubScreen('tourism'),
    },
    {
      id: 'jobs',
      label: t.categories.jobs.title,
      bg: 'bg-[#EFEAFE]',
      icon: <Briefcase className="w-7 h-7 text-[#6D28D9]" />,
      onClick: () => {
        setComingSoonTitle(t.categories.jobs.title);
        setSubScreen('coming-soon');
      },
    },
    {
      id: 'services',
      label: t.categories.services.title,
      bg: 'bg-[#FFF0E0]',
      icon: <Wrench className="w-7 h-7 text-[#EA580C]" />,
      onClick: () => {
        setComingSoonTitle(t.categories.services.title);
        setSubScreen('coming-soon');
      },
    },
    {
      id: 'community',
      label: t.categories.community.title,
      bg: 'bg-[#FCE8F1]',
      icon: <Users className="w-7 h-7 text-[#DB2777]" />,
      onClick: () => {
        setComingSoonTitle(t.categories.community.title);
        setSubScreen('coming-soon');
      },
    },
  ];

  const renderMainContent = () => {
    if (subScreen === 'shopping') {
      return (
        <MobileShoppingView
          lang={lang}
          cart={cart}
          onAdd={handleAddToCart}
          onUpdateQty={handleUpdateQty}
          onClearCart={() => setCart([])}
          onOrderPlaced={(o) => setOrders((prev) => [o, ...prev])}
          onBack={() => setSubScreen('none')}
        />
      );
    }

    if (subScreen === 'news') {
      return (
        <MobileNewsView
          lang={lang}
          onBack={() => setSubScreen('none')}
          savedIds={savedIds}
          onToggleSave={toggleSave}
        />
      );
    }

    if (subScreen === 'tourism') {
      return (
        <MobileTourismView
          lang={lang}
          onBookHotel={(b) => setBookings((prev) => [b, ...prev])}
          onBack={() => setSubScreen('none')}
        />
      );
    }

    if (subScreen === 'coming-soon') {
      return (
        <div className="p-6 text-center space-y-3 pt-16">
          <span className="inline-block px-3 py-1 rounded-full bg-blue-50 text-[#0B4DA2] text-xs font-bold">
            {t.comingSoon.badge}
          </span>
          <h3 className="text-lg font-extrabold text-slate-900">{comingSoonTitle}</h3>
          <p className="text-xs text-slate-600">{t.comingSoon.desc}</p>
          <button
            type="button"
            onClick={() => setSubScreen('none')}
            className="px-4 py-2 rounded-xl bg-[#0B4DA2] text-white text-xs font-bold cursor-pointer"
          >
            {t.comingSoon.backHome}
          </button>
        </div>
      );
    }

    if (activeTab === 'search') {
      const q = searchQuery.trim().toLowerCase();
      const prodHits = q
        ? PRODUCTS.filter(
            (p) => p.name.bn.toLowerCase().includes(q) || p.name.en.toLowerCase().includes(q)
          )
        : [];
      const hotelHits = q
        ? HOTELS.filter(
            (h) =>
              h.name.bn.toLowerCase().includes(q) ||
              h.name.en.toLowerCase().includes(q) ||
              h.location.bn.toLowerCase().includes(q) ||
              h.location.en.toLowerCase().includes(q)
          )
        : [];
      return (
        <div className="p-4 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-100 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          {!q && (
            <p className="text-xs text-slate-400 text-center py-8">{t.searchPlaceholder}</p>
          )}
          {prodHits.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setSubScreen('shopping')}
              className="w-full text-left p-2.5 rounded-xl bg-white border border-slate-200 flex justify-between text-xs cursor-pointer"
            >
              <span>
                {p.emoji} {p.name[lang]}
              </span>
              <span className="font-bold text-emerald-700">৳{p.price}</span>
            </button>
          ))}
          {hotelHits.map((h) => (
            <button
              key={h.id}
              type="button"
              onClick={() => setSubScreen('tourism')}
              className="w-full text-left p-2.5 rounded-xl bg-white border border-slate-200 flex justify-between text-xs cursor-pointer"
            >
              <span>{h.name[lang]}</span>
              <span className="font-bold text-orange-600">{h.location[lang]}</span>
            </button>
          ))}
        </div>
      );
    }

    if (activeTab === 'saved') {
      const savedNews = NEWS_ITEMS.filter((n) => savedIds.includes(n.id));
      return (
        <div className="p-4 space-y-3">
          <h2 className="text-base font-extrabold text-slate-900">
            {lang === 'bn' ? 'সংরক্ষিত' : 'Saved'}
          </h2>
          {savedNews.length === 0 ? (
            <p className="text-xs text-slate-400 py-8 text-center">
              {lang === 'bn' ? 'কোনো সংবাদ সংরক্ষিত নেই' : 'No saved articles yet'}
            </p>
          ) : (
            savedNews.map((n) => (
              <div
                key={n.id}
                onClick={() => setSubScreen('news')}
                className="bg-white rounded-2xl border border-slate-200 p-2.5 flex gap-3 cursor-pointer"
              >
                <img src={n.image} alt={n.title[lang]} className="w-16 h-16 rounded-xl object-cover" />
                <div className="flex-1">
                  <h3 className="text-xs font-bold text-slate-900 line-clamp-2">{n.title[lang]}</h3>
                  <span className="text-[10px] text-slate-400">{n.date[lang]}</span>
                </div>
              </div>
            ))
          )}
        </div>
      );
    }

    if (activeTab === 'alerts') {
      return <MobileAlertsView lang={lang} />;
    }

    if (activeTab === 'profile') {
      return (
        <MobileProfileView
          lang={lang}
          setLang={setLang}
          user={user}
          onLogin={setUser}
          onLogout={() => setUser(null)}
          orders={orders}
          bookings={bookings}
        />
      );
    }

    // DEFAULT HOME TAB (Matches img3)
    return (
      <div className="pb-4">
        {/* Hero Banner Card */}
        <div
          onClick={() => setSubScreen('tourism')}
          className="relative h-44 w-full bg-cover bg-center flex items-center justify-center cursor-pointer"
          style={{ backgroundImage: `url('/images/hero-bandarban.jpg')` }}
        >
          <div className="absolute inset-0 bg-slate-900/30" />
          <div className="relative z-10 text-center -rotate-3">
            <div className="font-script text-4xl font-bold text-white drop-shadow-lg leading-none">
              Explore
              <br />
              Bandarban
            </div>
            <svg viewBox="0 0 120 14" className="w-32 h-3.5 mx-auto mt-1 text-yellow-400" fill="none">
              <path
                d="M4 10C38 2 78 2 116 8"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>

        {/* Overlapping White Sheet with 2x3 Grid */}
        <div className="bg-white rounded-t-3xl -mt-5 relative z-10 px-4 pt-5">
          <div className="grid grid-cols-3 gap-2.5">
            {categoryTiles.map((tile) => (
              <button
                key={tile.id}
                type="button"
                onClick={tile.onClick}
                className={`${tile.bg} rounded-2xl py-3.5 px-2 flex flex-col items-center justify-center gap-2 shadow-2xs hover:scale-[1.02] transition-transform cursor-pointer`}
              >
                {tile.icon}
                <span className="text-[11px] font-bold text-slate-800">{tile.label}</span>
              </button>
            ))}
          </div>

          {/* Latest News Section */}
          <div className="mt-5">
            <div className="flex items-center justify-between mb-2.5">
              <h2 className="text-sm font-extrabold text-slate-900">
                {lang === 'bn' ? 'সর্বশেষ সংবাদ' : 'Latest News'}
              </h2>
              <button
                type="button"
                onClick={() => setSubScreen('news')}
                className="text-xs font-bold text-[#0B4DA2] inline-flex items-center gap-0.5 cursor-pointer"
              >
                {lang === 'bn' ? 'সব দেখুন' : 'See All'} <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-2.5">
              {NEWS_ITEMS.slice(0, 2).map((n) => (
                <div
                  key={n.id}
                  onClick={() => setSubScreen('news')}
                  className="bg-slate-50 rounded-2xl p-2.5 flex gap-3 border border-slate-100 cursor-pointer"
                >
                  <img
                    src={n.image}
                    alt={n.title[lang]}
                    className="w-24 h-18 rounded-xl object-cover shrink-0"
                  />
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <h3 className="text-xs font-bold text-slate-900 line-clamp-2 leading-snug">
                      {n.title[lang]}
                    </h3>
                    <span className="text-[10px] text-slate-500 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {n.date[lang]}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const navTabs: { id: TabId; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: lang === 'bn' ? 'হোম' : 'Home', icon: <Home className="w-5 h-5" /> },
    { id: 'search', label: lang === 'bn' ? 'খুঁজুন' : 'Search', icon: <Search className="w-5 h-5" /> },
    { id: 'saved', label: lang === 'bn' ? 'সংরক্ষিত' : 'Saved', icon: <Heart className="w-5 h-5" /> },
    { id: 'alerts', label: lang === 'bn' ? 'অ্যালার্ট' : 'Alerts', icon: <Bell className="w-5 h-5" /> },
    { id: 'profile', label: lang === 'bn' ? 'প্রোফাইল' : 'Profile', icon: <User className="w-5 h-5" /> },
  ];

  return (
    <div
      className={`min-h-screen flex flex-col items-center justify-center ${
        fullScreen ? 'bg-white' : 'bg-gradient-to-br from-slate-900 via-[#0B2240] to-emerald-950 p-3 sm:p-6'
      }`}
    >
      {/* Desktop Mode Toggle */}
      <div className="hidden sm:flex items-center gap-2 mb-3">
        <button
          type="button"
          onClick={() => setFullScreen(!fullScreen)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-semibold backdrop-blur-xs cursor-pointer"
        >
          {fullScreen ? <Smartphone className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          <span>{fullScreen ? 'Phone Frame' : 'Full Screen'}</span>
        </button>
        <button
          type="button"
          onClick={() => setLang(lang === 'bn' ? 'en' : 'bn')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-semibold backdrop-blur-xs cursor-pointer"
        >
          <Globe className="w-3.5 h-3.5" />
          <span>{lang === 'bn' ? 'বাংলা / EN' : 'English / বাং'}</span>
        </button>
      </div>

      {/* Phone Shell */}
      <div
        className={`relative bg-white flex flex-col overflow-hidden ${
          fullScreen
            ? 'w-full h-screen'
            : 'w-full max-w-[390px] h-[780px] max-h-[92vh] rounded-[44px] border-[10px] border-slate-900 shadow-2xl'
        }`}
      >
        {/* iOS Status Bar */}
        {!fullScreen && (
          <div className="px-6 pt-2.5 pb-1 flex items-center justify-between text-[11px] font-bold text-slate-900 bg-white shrink-0">
            <span>9:41</span>
            <div className="w-24 h-5 bg-slate-900 rounded-full" />
            <div className="flex items-center gap-1">
              <span>5G</span>
              <span className="inline-block w-4 h-2.5 border border-slate-900 rounded-xs relative">
                <span className="absolute inset-0.5 bg-slate-900 rounded-2xs" />
              </span>
            </div>
          </div>
        )}

        {/* App Top Bar */}
        <header className="px-4 py-2 flex items-center justify-between bg-white border-b border-slate-100 shrink-0">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-800 cursor-pointer"
            aria-label="Menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <Logo
            compact
            onClick={() => {
              setSubScreen('none');
              setActiveTab('home');
            }}
          />

          <button
            type="button"
            onClick={() => {
              setSubScreen('none');
              setActiveTab('alerts');
            }}
            className="relative p-1.5 rounded-lg hover:bg-slate-100 text-slate-800 cursor-pointer"
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500" />
          </button>
        </header>

        {/* Scrollable App Body */}
        <main className="flex-1 overflow-y-auto no-scrollbar bg-slate-50 relative">
          {renderMainContent()}
        </main>

        {/* Bottom Tab Bar (5 tabs matching img3) */}
        <nav className="bg-white border-t border-slate-200 px-2 py-1.5 flex items-center justify-around shrink-0">
          {navTabs.map((tab) => {
            const isActive = subScreen === 'none' && activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setSubScreen('none');
                  setActiveTab(tab.id);
                }}
                className={`flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-xl cursor-pointer transition-colors ${
                  isActive ? 'text-[#0B4DA2]' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                {tab.icon}
                <span className="text-[10px] font-bold">{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Home Indicator */}
        {!fullScreen && (
          <div className="bg-white pb-2 pt-0.5 flex justify-center shrink-0">
            <div className="w-28 h-1 rounded-full bg-slate-900/80" />
          </div>
        )}

        {/* Slide-over App Drawer */}
        {drawerOpen && (
          <div className="absolute inset-0 z-40 bg-slate-900/50 flex">
            <div className="w-64 bg-white h-full p-4 flex flex-col justify-between shadow-xl">
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <Logo compact />
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    className="p-1 rounded-full hover:bg-slate-100 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="mt-4 space-y-1">
                  {[
                    { label: t.nav.home, action: () => setSubScreen('none') },
                    { label: t.nav.shopping, action: () => setSubScreen('shopping') },
                    { label: t.nav.news, action: () => setSubScreen('news') },
                    { label: t.nav.tourism, action: () => setSubScreen('tourism') },
                  ].map((item, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        item.action();
                        setDrawerOpen(false);
                      }}
                      className="w-full text-left px-3 py-2.5 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setLang(lang === 'bn' ? 'en' : 'bn')}
                className="w-full py-2.5 rounded-xl bg-slate-100 text-xs font-bold text-slate-800 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Globe className="w-4 h-4 text-blue-600" />
                <span>{lang === 'bn' ? 'Switch to English' : 'বাংলায় দেখুন'}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
