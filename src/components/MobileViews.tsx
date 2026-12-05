import React, { useState } from 'react';
import {
  ArrowLeft,
  Search,
  Plus,
  Minus,
  ShoppingCart,
  MapPin,
  Star,
  Clock,
  CheckCircle2,
  X,
  Globe,
  LogOut,
  UserCheck,
  Bell,
  Heart,
} from 'lucide-react';
import type { Lang } from '../data/translations';
import { translations } from '../data/translations';
import {
  PRODUCTS,
  PRODUCT_CATEGORIES,
  NEWS_ITEMS,
  HOTELS,
  HOTEL_LOCATIONS,
  DELIVERY_AREAS,
  type Product,
  type NewsItem,
  type Hotel,
} from '../data/mockData';

export interface MobileCartItem {
  product: Product;
  quantity: number;
}

export interface MobileOrder {
  id: string;
  total: number;
  itemsCount: number;
  area: string;
}

export interface MobileBooking {
  id: string;
  hotelName: { bn: string; en: string };
  checkIn: string;
  checkOut: string;
  totalPrice: number;
}

/* ---------------- MOBILE SHOPPING ---------------- */
export const MobileShoppingView: React.FC<{
  lang: Lang;
  cart: MobileCartItem[];
  onAdd: (p: Product) => void;
  onUpdateQty: (id: string, delta: number) => void;
  onClearCart: () => void;
  onOrderPlaced: (o: MobileOrder) => void;
  onBack: () => void;
}> = ({ lang, cart, onAdd, onUpdateQty, onClearCart, onOrderPlaced, onBack }) => {
  const t = translations[lang].shoppingPage;
  const [cat, setCat] = useState('all');
  const [q, setQ] = useState('');
  const [showCheckout, setShowCheckout] = useState(false);
  const [area, setArea] = useState(DELIVERY_AREAS[0].id);
  const [phone, setPhone] = useState('');
  const [orderDone, setOrderDone] = useState<string | null>(null);

  const filtered = PRODUCTS.filter(
    (p) =>
      (cat === 'all' || p.category === cat) &&
      (!q.trim() ||
        p.name.bn.toLowerCase().includes(q.toLowerCase()) ||
        p.name.en.toLowerCase().includes(q.toLowerCase()))
  );

  const getQty = (id: string) => cart.find((c) => c.product.id === id)?.quantity ?? 0;
  const subtotal = cart.reduce((s, c) => s + c.product.price * c.quantity, 0);
  const totalCount = cart.reduce((s, c) => s + c.quantity, 0);

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    const id = `ORD-${Math.floor(10000 + Math.random() * 90000)}`;
    const areaObj = DELIVERY_AREAS.find((a) => a.id === area);
    onOrderPlaced({
      id,
      total: subtotal + 40,
      itemsCount: totalCount,
      area: areaObj ? (lang === 'bn' ? areaObj.bn : areaObj.en) : area,
    });
    onClearCart();
    setOrderDone(id);
  };

  return (
    <div className="pb-6">
      <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-xs px-4 py-3 border-b border-slate-100 flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="p-1.5 rounded-full hover:bg-slate-100 cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5 text-slate-700" />
        </button>
        <h2 className="text-sm font-extrabold text-slate-900">{translations[lang].nav.shopping}</h2>
        <button
          type="button"
          onClick={() => {
            setOrderDone(null);
            setShowCheckout(true);
          }}
          className="relative p-1.5 rounded-full bg-emerald-50 text-emerald-700 cursor-pointer"
        >
          <ShoppingCart className="w-5 h-5" />
          {totalCount > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emerald-600 text-white text-[10px] font-bold flex items-center justify-center">
              {totalCount}
            </span>
          )}
        </button>
      </div>

      <div className="px-4 pt-3 space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t.searchProducts}
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-100 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {PRODUCT_CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCat(c.id)}
              className={`px-3 py-1.5 rounded-full text-[11px] font-bold shrink-0 cursor-pointer ${
                cat === c.id
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {lang === 'bn' ? c.bn : c.en}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {filtered.map((p) => {
            const qty = getQty(p.id);
            return (
              <div
                key={p.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-2.5 flex flex-col shadow-2xs"
              >
                <div
                  className={`h-20 rounded-xl bg-gradient-to-br ${p.bgClass} flex items-center justify-center text-4xl`}
                >
                  {p.emoji}
                </div>
                <h3 className="text-xs font-bold text-slate-900 mt-2 line-clamp-1">
                  {p.name[lang]}
                </h3>
                <p className="text-[10px] text-slate-500">{p.unit[lang]}</p>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-xs font-extrabold text-emerald-700">৳{p.price}</span>
                  {qty === 0 ? (
                    <button
                      type="button"
                      onClick={() => onAdd(p)}
                      className="px-2 py-1 rounded-lg bg-emerald-600 text-white text-[10px] font-bold cursor-pointer"
                    >
                      + {lang === 'bn' ? 'যোগ' : 'Add'}
                    </button>
                  ) : (
                    <div className="flex items-center gap-1 bg-emerald-50 rounded-lg px-1 py-0.5">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(p.id, -1)}
                        className="p-0.5 text-emerald-700 cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-[11px] font-bold">{qty}</span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(p.id, 1)}
                        className="p-0.5 text-emerald-700 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Checkout Sheet */}
      {showCheckout && (
        <div className="absolute inset-0 z-30 bg-slate-900/50 flex items-end">
          <div className="bg-white w-full rounded-t-3xl p-4 max-h-[85%] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-extrabold">{t.cartTitle}</h3>
              <button
                type="button"
                onClick={() => setShowCheckout(false)}
                className="p-1 rounded-full hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {orderDone ? (
              <div className="py-6 text-center space-y-2">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <p className="text-sm font-extrabold">{t.orderSuccess}</p>
                <p className="text-xs text-slate-500">#{orderDone}</p>
              </div>
            ) : cart.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-500">{t.emptyCart}</p>
            ) : (
              <form onSubmit={handleCheckout} className="mt-3 space-y-3">
                {cart.map((c) => (
                  <div key={c.product.id} className="flex justify-between text-xs">
                    <span>
                      {c.product.emoji} {c.product.name[lang]} × {c.quantity}
                    </span>
                    <span className="font-bold">৳{c.product.price * c.quantity}</span>
                  </div>
                ))}
                <select
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                >
                  {DELIVERY_AREAS.map((a) => (
                    <option key={a.id} value={a.id}>
                      {lang === 'bn' ? a.bn : a.en}
                    </option>
                  ))}
                </select>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
                <div className="flex justify-between text-sm font-extrabold pt-2 border-t border-slate-100">
                  <span>{t.total}</span>
                  <span className="text-emerald-700">৳{subtotal + 40}</span>
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                >
                  {t.checkout}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

/* ---------------- MOBILE NEWS ---------------- */
export const MobileNewsView: React.FC<{
  lang: Lang;
  onBack: () => void;
  savedIds: string[];
  onToggleSave: (id: string) => void;
}> = ({ lang, onBack, savedIds, onToggleSave }) => {
  const t = translations[lang].newsPage;
  const [tab, setTab] = useState<'all' | 'bandarban' | 'national'>('all');
  const [activeArticle, setActiveArticle] = useState<NewsItem | null>(null);

  const filtered = NEWS_ITEMS.filter((n) => tab === 'all' || n.type === tab);

  return (
    <div className="pb-6">
      <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-xs px-4 py-3 border-b border-slate-100 flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="p-1.5 rounded-full hover:bg-slate-100 cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5 text-slate-700" />
        </button>
        <h2 className="text-sm font-extrabold text-slate-900">{translations[lang].nav.news}</h2>
        <div className="w-8" />
      </div>

      <div className="px-4 pt-3 space-y-3">
        <div className="flex gap-1.5">
          {[
            { id: 'all', label: t.allNews },
            { id: 'bandarban', label: t.bandarbanNews },
            { id: 'national', label: t.nationalNews },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as 'all' | 'bandarban' | 'national')}
              className={`px-3 py-1.5 rounded-full text-[11px] font-bold cursor-pointer ${
                tab === item.id
                  ? 'bg-[#0B4DA2] text-white'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          {filtered.map((n) => {
            const isSaved = savedIds.includes(n.id);
            return (
              <div
                key={n.id}
                onClick={() => setActiveArticle(n)}
                className="bg-white rounded-2xl border border-slate-200/80 p-2.5 flex gap-3 shadow-2xs cursor-pointer"
              >
                <img
                  src={n.image}
                  alt={n.title[lang]}
                  className="w-22 h-20 rounded-xl object-cover shrink-0"
                />
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[10px] font-bold text-blue-700">
                        {n.category[lang]}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleSave(n.id);
                        }}
                        className="p-0.5 cursor-pointer"
                      >
                        <Heart
                          className={`w-3.5 h-3.5 ${
                            isSaved ? 'fill-rose-500 text-rose-500' : 'text-slate-400'
                          }`}
                        />
                      </button>
                    </div>
                    <h3 className="text-xs font-bold text-slate-900 line-clamp-2 mt-0.5">
                      {n.title[lang]}
                    </h3>
                  </div>
                  <span className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {n.date[lang]}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {activeArticle && (
        <div className="absolute inset-0 z-30 bg-white overflow-y-auto p-4">
          <div className="flex items-center justify-between pb-3">
            <button
              type="button"
              onClick={() => setActiveArticle(null)}
              className="p-1.5 rounded-full bg-slate-100 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-bold text-blue-700">{activeArticle.category[lang]}</span>
            <div className="w-7" />
          </div>
          <img
            src={activeArticle.image}
            alt={activeArticle.title[lang]}
            className="w-full h-44 object-cover rounded-2xl"
          />
          <h3 className="text-base font-extrabold text-slate-900 mt-3 leading-snug">
            {activeArticle.title[lang]}
          </h3>
          <p className="text-[11px] text-slate-400 mt-1">
            {activeArticle.date[lang]} • {activeArticle.source[lang]}
          </p>
          <p className="text-xs text-slate-700 mt-3 leading-relaxed">
            {activeArticle.content[lang]}
          </p>
        </div>
      )}
    </div>
  );
};

/* ---------------- MOBILE TOURISM & HOTELS ---------------- */
export const MobileTourismView: React.FC<{
  lang: Lang;
  onBookHotel: (b: MobileBooking) => void;
  onBack: () => void;
}> = ({ lang, onBookHotel, onBack }) => {
  const t = translations[lang].tourismPage;
  const [loc, setLoc] = useState('all');
  const [q, setQ] = useState('');
  const [selectedHotel, setSelectedHotel] = useState<Hotel | null>(null);
  const [checkIn, setCheckIn] = useState('2026-05-15');
  const [checkOut, setCheckOut] = useState('2026-05-17');
  const [bookedRef, setBookedRef] = useState<string | null>(null);

  const filtered = HOTELS.filter(
    (h) =>
      (loc === 'all' || h.locationId === loc) &&
      (!q.trim() ||
        h.name.bn.toLowerCase().includes(q.toLowerCase()) ||
        h.name.en.toLowerCase().includes(q.toLowerCase()) ||
        h.location.bn.toLowerCase().includes(q.toLowerCase()) ||
        h.location.en.toLowerCase().includes(q.toLowerCase()))
  );

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedHotel) return;
    const ref = `BDO-${Math.floor(100000 + Math.random() * 900000)}`;
    onBookHotel({
      id: ref,
      hotelName: selectedHotel.name,
      checkIn,
      checkOut,
      totalPrice: selectedHotel.pricePerNight * 2,
    });
    setBookedRef(ref);
  };

  return (
    <div className="pb-6">
      <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-xs px-4 py-3 border-b border-slate-100 flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="p-1.5 rounded-full hover:bg-slate-100 cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5 text-slate-700" />
        </button>
        <h2 className="text-sm font-extrabold text-slate-900">
          {translations[lang].nav.tourism}
        </h2>
        <div className="w-8" />
      </div>

      <div className="px-4 pt-3 space-y-3">
        <div className="relative">
          <MapPin className="w-4 h-4 text-orange-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t.searchHotel}
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-100 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
        </div>

        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {HOTEL_LOCATIONS.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => setLoc(l.id)}
              className={`px-3 py-1.5 rounded-full text-[11px] font-bold shrink-0 cursor-pointer ${
                loc === l.id
                  ? 'bg-orange-500 text-white'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {lang === 'bn' ? l.bn : l.en}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          {filtered.map((h) => (
            <div
              key={h.id}
              className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-2xs"
            >
              <div className="relative h-28">
                <img src={h.image} alt={h.name[lang]} className="w-full h-full object-cover" />
                <span className="absolute top-2 left-2 bg-white/90 px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-orange-500" /> {h.location[lang]}
                </span>
                <span className="absolute top-2 right-2 bg-slate-900/80 text-white px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1">
                  <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" /> {h.rating}
                </span>
              </div>
              <div className="p-3 flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-xs font-extrabold text-slate-900">{h.name[lang]}</h3>
                  <p className="text-[11px] font-bold text-orange-600 mt-0.5">
                    ৳{h.pricePerNight.toLocaleString()}{' '}
                    <span className="font-normal text-slate-500">{t.perNight}</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setBookedRef(null);
                    setSelectedHotel(h);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-orange-500 text-white text-[11px] font-bold cursor-pointer"
                >
                  {t.bookNow}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {selectedHotel && (
        <div className="absolute inset-0 z-30 bg-slate-900/50 flex items-end">
          <div className="bg-white w-full rounded-t-3xl p-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-extrabold">{selectedHotel.name[lang]}</h3>
              <button
                type="button"
                onClick={() => setSelectedHotel(null)}
                className="p-1 rounded-full hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {bookedRef ? (
              <div className="py-6 text-center space-y-2">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <p className="text-sm font-extrabold">{t.bookingSuccess}</p>
                <p className="text-xs text-slate-500">{bookedRef}</p>
              </div>
            ) : (
              <form onSubmit={handleBook} className="mt-3 space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] font-bold text-slate-600">{t.checkIn}</label>
                    <input
                      type="date"
                      value={checkIn}
                      onChange={(e) => setCheckIn(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-600">{t.checkOut}</label>
                    <input
                      type="date"
                      value={checkOut}
                      onChange={(e) => setCheckOut(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-orange-500 text-white text-xs font-bold cursor-pointer"
                >
                  {t.confirmBooking} (৳{(selectedHotel.pricePerNight * 2).toLocaleString()})
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

/* ---------------- MOBILE PROFILE & ALERTS ---------------- */
export const MobileProfileView: React.FC<{
  lang: Lang;
  setLang: (l: Lang) => void;
  user: { name: string; contact: string } | null;
  onLogin: (u: { name: string; contact: string }) => void;
  onLogout: () => void;
  orders: MobileOrder[];
  bookings: MobileBooking[];
}> = ({ lang, setLang, user, onLogin, onLogout, orders, bookings }) => {
  const t = translations[lang].auth;
  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-extrabold text-slate-900">{translations[lang].profile}</h2>
        <button
          type="button"
          onClick={() => setLang(lang === 'bn' ? 'en' : 'bn')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 text-xs font-bold text-slate-700 cursor-pointer"
        >
          <Globe className="w-3.5 h-3.5 text-blue-600" />
          <span>{lang === 'bn' ? 'বাংলা → EN' : 'English → বাং'}</span>
        </button>
      </div>

      {user ? (
        <div className="bg-blue-50 border border-blue-100 rounded-2xl p-3.5 flex items-center justify-between">
          <div>
            <p className="text-sm font-extrabold text-slate-900">{user.name}</p>
            <p className="text-xs text-slate-500">{user.contact}</p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="p-2 rounded-xl bg-white text-rose-600 border border-rose-200 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl p-4 text-center space-y-2.5">
          <p className="text-xs text-slate-600">{t.subtitle}</p>
          <button
            type="button"
            onClick={() =>
              onLogin({
                name: lang === 'bn' ? 'রাশেদ মারমা' : 'Rashed Marma',
                contact: 'rashed@bandarbanone.bd',
              })
            }
            className="w-full py-2.5 rounded-xl bg-[#0B4DA2] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <UserCheck className="w-4 h-4" />
            <span>{t.demoLogin}</span>
          </button>
        </div>
      )}

      <div>
        <h3 className="text-xs font-bold text-slate-700 mb-2">{t.myOrders}</h3>
        {orders.length === 0 ? (
          <p className="text-xs text-slate-400 bg-slate-50 p-3 rounded-xl">{t.noOrders}</p>
        ) : (
          <div className="space-y-2">
            {orders.map((o) => (
              <div key={o.id} className="bg-white p-3 rounded-xl border border-slate-200 text-xs flex justify-between">
                <span>#{o.id} ({o.area})</span>
                <span className="font-bold text-emerald-700">৳{o.total}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <h3 className="text-xs font-bold text-slate-700 mb-2">{t.myBookings}</h3>
        {bookings.length === 0 ? (
          <p className="text-xs text-slate-400 bg-slate-50 p-3 rounded-xl">{t.noBookings}</p>
        ) : (
          <div className="space-y-2">
            {bookings.map((b) => (
              <div key={b.id} className="bg-white p-3 rounded-xl border border-slate-200 text-xs flex justify-between">
                <span>{b.hotelName[lang]}</span>
                <span className="font-bold text-orange-600">৳{b.totalPrice}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export const MobileAlertsView: React.FC<{ lang: Lang }> = ({ lang }) => {
  const alerts = [
    {
      title:
        lang === 'bn'
          ? 'নীলগিরি আবহাওয়া আপডেট'
          : 'Nilgiri Weather Update',
      desc:
        lang === 'bn'
          ? 'আগামীকাল সকালে মেঘের চমৎকার দৃশ্য দেখা যাওয়ার সম্ভাবনা রয়েছে।'
          : 'Clear morning clouds expected at Nilgiri viewpoint tomorrow.',
      time: lang === 'bn' ? '১০ মিনিট আগে' : '10m ago',
    },
    {
      title:
        lang === 'bn'
          ? 'নিত্যপণ্যে বিশেষ ছাড়'
          : 'Essentials Price Drop',
      desc:
        lang === 'bn'
          ? 'মিনিকেট চাল ও মসুর ডালে চলছে বান্দরবান ওয়ান বিশেষ অফার!'
          : 'Special community discount on Miniket Rice & Masoor Dal today.',
      time: lang === 'bn' ? '১ ঘণ্টা আগে' : '1h ago',
    },
  ];

  return (
    <div className="p-4 space-y-3">
      <h2 className="text-base font-extrabold text-slate-900">
        {lang === 'bn' ? 'নোটিফিকেশন' : 'Alerts'}
      </h2>
      {alerts.map((a, idx) => (
        <div key={idx} className="bg-white p-3.5 rounded-2xl border border-slate-200 flex gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#0B4DA2] flex items-center justify-center shrink-0">
            <Bell className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-900">{a.title}</h3>
            <p className="text-[11px] text-slate-600 mt-0.5">{a.desc}</p>
            <span className="text-[10px] text-slate-400 mt-1 block">{a.time}</span>
          </div>
        </div>
      ))}
    </div>
  );
};
