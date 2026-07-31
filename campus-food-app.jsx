import { useState, useEffect, useCallback } from "react";
import {
  ShoppingCart, Plus, Minus, X, Check, Clock, ChefHat, Store,
  Ticket, ArrowLeft, MapPin, CircleSlash, PackageCheck, Flame, Search
} from "lucide-react";

// ---------------------------------------------------------------------------
// Seed data — Ghanaian campus chop bars
// ---------------------------------------------------------------------------
const SEED_VENDORS = [
  {
    id: "auntie-ama",
    name: "Auntie Ama's Kitchen",
    tag: "Local favourites",
    accent: "emerald",
    items: [
      { id: "aa1", name: "Waakye Special", desc: "Rice & beans, wele, gari, shito, boiled egg", price: 22, category: "Mains", available: true },
      { id: "aa2", name: "Jollof Rice with Chicken", desc: "Smoky jollof, grilled chicken leg, coleslaw", price: 28, category: "Mains", available: true },
      { id: "aa3", name: "Red-Red with Plantain", desc: "Bean stew in palm oil, fried ripe plantain", price: 20, category: "Mains", available: true },
      { id: "aa4", name: "Banku with Tilapia", desc: "Fermented corn & cassava dough, grilled tilapia, pepper sauce", price: 35, category: "Mains", available: true },
      { id: "aa5", name: "Kelewele", desc: "Spiced fried plantain cubes with groundnuts", price: 10, category: "Snacks", available: true },
    ],
  },
  {
    id: "opoku-chop",
    name: "Opoku Chop Bar",
    tag: "Soups & swallow",
    accent: "orange",
    items: [
      { id: "oc1", name: "Fufu with Light Soup", desc: "Pounded cassava & plantain, goat meat light soup", price: 25, category: "Mains", available: true },
      { id: "oc2", name: "Banku with Okro Soup", desc: "Banku, okro soup, assorted meat", price: 24, category: "Mains", available: true },
      { id: "oc3", name: "Rice Balls with Groundnut Soup", desc: "Soft rice balls, spicy groundnut soup, chicken", price: 23, category: "Mains", available: true },
      { id: "oc4", name: "Yam with Palava Sauce", desc: "Boiled yam, kontomire palava sauce", price: 18, category: "Mains", available: false },
    ],
  },
  {
    id: "faith-waakye",
    name: "Faith Waakye Corner",
    tag: "Breakfast & waakye",
    accent: "amber",
    items: [
      { id: "fw1", name: "Waakye with Wele", desc: "Classic waakye plate with wele and gari", price: 18, category: "Mains", available: true },
      { id: "fw2", name: "Waakye with Fried Fish", desc: "Waakye plate, whole fried tilapia", price: 26, category: "Mains", available: true },
      { id: "fw3", name: "Gob3 (Gari & Beans)", desc: "Gari, beans, shito, boiled egg, avocado", price: 16, category: "Mains", available: true },
      { id: "fw4", name: "Fried Yam & Pepper", desc: "Crispy fried yam, kpakpo shito pepper sauce", price: 14, category: "Snacks", available: true },
    ],
  },
  {
    id: "sarkodie-spot",
    name: "Sarkodie Spot",
    tag: "Fast bites & drinks",
    accent: "emerald",
    items: [
      { id: "ss1", name: "Meat Pie", desc: "Flaky pastry, spiced minced beef filling", price: 6, category: "Snacks", available: true },
      { id: "ss2", name: "Spring Rolls (3pc)", desc: "Crispy vegetable spring rolls", price: 9, category: "Snacks", available: true },
      { id: "ss3", name: "Fried Rice & Chicken", desc: "Vegetable fried rice, grilled chicken", price: 27, category: "Mains", available: true },
      { id: "ss4", name: "Sobolo", desc: "Chilled hibiscus drink, ginger & pineapple", price: 8, category: "Drinks", available: true },
      { id: "ss5", name: "Ice Kenkey", desc: "Blended kenkey drink with milk & sugar", price: 10, category: "Drinks", available: true },
    ],
  },
];

const ACCENTS = {
  emerald: { chip: "bg-emerald-800 text-white", ring: "ring-emerald-800", text: "text-emerald-800", soft: "bg-emerald-50", bar: "bg-emerald-800" },
  orange: { chip: "bg-orange-800 text-white", ring: "ring-orange-800", text: "text-orange-800", soft: "bg-orange-50", bar: "bg-orange-800" },
  amber: { chip: "bg-amber-600 text-white", ring: "ring-amber-600", text: "text-amber-700", soft: "bg-amber-50", bar: "bg-amber-600" },
};

const STATUS_FLOW = ["placed", "preparing", "ready", "completed"];
const STATUS_LABEL = { placed: "Order placed", preparing: "Preparing", ready: "Ready for pickup", completed: "Picked up" };
const STATUS_NEXT_LABEL = { placed: "Start preparing", preparing: "Mark ready", ready: "Mark picked up" };

const GHS = (n) => `GH₵${n.toFixed(2)}`;

// Small perforation strip that reads as a torn ticket edge
function Perforation() {
  return (
    <div className="flex justify-between px-1" aria-hidden="true">
      {Array.from({ length: 22 }).map((_, i) => (
        <span key={i} className="w-1.5 h-1.5 rounded-full bg-stone-50 border border-stone-300" />
      ))}
    </div>
  );
}

function OrderTicket({ order }) {
  const idx = STATUS_FLOW.indexOf(order.status);
  return (
    <div className="bg-white border border-stone-300 rounded-xl overflow-hidden shadow-sm">
      <div className="p-4 flex items-start justify-between">
        <div>
          <p className="text-xs uppercase tracking-wide text-stone-500 font-semibold">{order.vendorName}</p>
          <p className="font-serif text-2xl font-bold text-stone-900 mt-0.5">{order.id}</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-stone-500">Total</p>
          <p className="font-bold text-stone-900">{GHS(order.total)}</p>
        </div>
      </div>
      <div className="px-4 pb-3 -mt-1">
        <Perforation />
      </div>
      <div className="px-4 pb-4 space-y-1 text-sm text-stone-700">
        {order.items.map((it) => (
          <div key={it.id} className="flex justify-between">
            <span>{it.qty}× {it.name}</span>
            <span>{GHS(it.price * it.qty)}</span>
          </div>
        ))}
      </div>
      <div className="px-4 pb-2 flex items-center gap-2 text-xs text-stone-500">
        <MapPin size={13} /> {order.location} · {order.pickupTime}
      </div>
      <div className="px-4 pb-4">
        <div className="flex items-center gap-1.5">
          {STATUS_FLOW.map((s, i) => (
            <div key={s} className="flex-1 flex items-center gap-1.5">
              <div className={`h-1.5 flex-1 rounded-full ${i <= idx ? "bg-emerald-800" : "bg-stone-200"}`} />
            </div>
          ))}
        </div>
        <p className="text-xs font-semibold text-emerald-800 mt-2">{STATUS_LABEL[order.status]}</p>
      </div>
    </div>
  );
}

export default function CampusFoodApp() {
  const [view, setView] = useState("order"); // order | vendor | myorders
  const [vendors, setVendors] = useState(null);
  const [orders, setOrders] = useState(null);
  const [myOrderIds, setMyOrderIds] = useState([]);
  const [cart, setCart] = useState([]); // {vendorId, vendorName, itemId, name, price, qty}
  const [cartOpen, setCartOpen] = useState(false);
  const [activeVendorId, setActiveVendorId] = useState(null);
  const [managingVendorId, setManagingVendorId] = useState(SEED_VENDORS[0].id);
  const [vendorTab, setVendorTab] = useState("orders");
  const [loading, setLoading] = useState(true);
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [checkoutInfo, setCheckoutInfo] = useState({ location: "", pickupTime: "As soon as possible", note: "" });
  const [addItemForm, setAddItemForm] = useState(null);
  const [search, setSearch] = useState("");

  // ---- load / seed shared + personal data ----
  useEffect(() => {
    (async () => {
      try {
        let v;
        try {
          const res = await window.storage.get("vendors-menu", true);
          v = JSON.parse(res.value);
        } catch {
          v = SEED_VENDORS;
          await window.storage.set("vendors-menu", JSON.stringify(v), true);
        }
        let o;
        try {
          const res = await window.storage.get("orders", true);
          o = JSON.parse(res.value);
        } catch {
          o = [];
          await window.storage.set("orders", JSON.stringify(o), true);
        }
        let mine;
        try {
          const res = await window.storage.get("my-order-ids", false);
          mine = JSON.parse(res.value);
        } catch {
          mine = [];
        }
        setVendors(v);
        setOrders(o);
        setMyOrderIds(mine);
      } catch (e) {
        console.error("Failed to load app data", e);
        setVendors(SEED_VENDORS);
        setOrders([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const saveVendors = useCallback(async (next) => {
    setVendors(next);
    try {
      await window.storage.set("vendors-menu", JSON.stringify(next), true);
    } catch (e) {
      console.error("Could not save menu", e);
    }
  }, []);

  const saveOrders = useCallback(async (next) => {
    setOrders(next);
    try {
      await window.storage.set("orders", JSON.stringify(next), true);
    } catch (e) {
      console.error("Could not save orders", e);
    }
  }, []);

  const saveMyOrderIds = useCallback(async (next) => {
    setMyOrderIds(next);
    try {
      await window.storage.set("my-order-ids", JSON.stringify(next), false);
    } catch (e) {
      console.error("Could not save personal order ids", e);
    }
  }, []);

  // refresh orders when switching into vendor or myorders view, so status feels live
  const refreshOrders = useCallback(async () => {
    try {
      const res = await window.storage.get("orders", true);
      setOrders(JSON.parse(res.value));
    } catch {
      // ignore — nothing saved yet
    }
  }, []);

  useEffect(() => {
    if (view === "vendor" || view === "myorders") refreshOrders();
  }, [view, refreshOrders]);

  if (loading || !vendors || !orders) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="flex items-center gap-2 text-stone-500">
          <ChefHat className="animate-pulse" /> Loading campus menus…
        </div>
      </div>
    );
  }

  // ---- cart helpers ----
  const addToCart = (vendor, item) => {
    setCart((prev) => {
      const otherVendorItems = prev.filter((c) => c.vendorId !== vendor.id);
      const sameVendor = prev.filter((c) => c.vendorId === vendor.id);
      const existing = sameVendor.find((c) => c.itemId === item.id);
      let updated;
      if (existing) {
        updated = sameVendor.map((c) => (c.itemId === item.id ? { ...c, qty: c.qty + 1 } : c));
      } else {
        updated = [...sameVendor, { vendorId: vendor.id, vendorName: vendor.name, itemId: item.id, name: item.name, price: item.price, qty: 1 }];
      }
      // cart is single-vendor at a time (like most campus ordering apps)
      return [...updated];
    });
  };

  const changeQty = (itemId, delta) => {
    setCart((prev) =>
      prev
        .map((c) => (c.itemId === itemId ? { ...c, qty: c.qty + delta } : c))
        .filter((c) => c.qty > 0)
    );
  };

  const cartVendorId = cart[0]?.vendorId ?? null;
  const cartTotal = cart.reduce((sum, c) => sum + c.price * c.qty, 0);
  const cartCount = cart.reduce((sum, c) => sum + c.qty, 0);

  const placeOrder = async () => {
    if (cart.length === 0) return;
    const vendor = vendors.find((v) => v.id === cartVendorId);
    const ticketNum = 100 + orders.length;
    const order = {
      id: `CQ-${ticketNum}`,
      vendorId: vendor.id,
      vendorName: vendor.name,
      items: cart.map((c) => ({ id: c.itemId, name: c.name, price: c.price, qty: c.qty })),
      total: cartTotal,
      location: checkoutInfo.location || "Not specified",
      pickupTime: checkoutInfo.pickupTime,
      note: checkoutInfo.note,
      status: "placed",
      placedAt: Date.now(),
    };
    const nextOrders = [...orders, order];
    await saveOrders(nextOrders);
    await saveMyOrderIds([...myOrderIds, order.id]);
    setCart([]);
    setCartOpen(false);
    setConfirmedOrder(order);
    setCheckoutInfo({ location: "", pickupTime: "As soon as possible", note: "" });
  };

  const advanceStatus = async (orderId) => {
    const next = orders.map((o) => {
      if (o.id !== orderId) return o;
      const idx = STATUS_FLOW.indexOf(o.status);
      const nextStatus = STATUS_FLOW[Math.min(idx + 1, STATUS_FLOW.length - 1)];
      return { ...o, status: nextStatus };
    });
    await saveOrders(next);
  };

  const toggleAvailability = async (vendorId, itemId) => {
    const next = vendors.map((v) =>
      v.id !== vendorId
        ? v
        : { ...v, items: v.items.map((it) => (it.id === itemId ? { ...it, available: !it.available } : it)) }
    );
    await saveVendors(next);
  };

  const updateItemPrice = async (vendorId, itemId, price) => {
    const next = vendors.map((v) =>
      v.id !== vendorId ? v : { ...v, items: v.items.map((it) => (it.id === itemId ? { ...it, price } : it)) }
    );
    await saveVendors(next);
  };

  const addMenuItem = async (vendorId, itemData) => {
    const newItem = {
      id: `${vendorId}-${Date.now()}`,
      name: itemData.name,
      desc: itemData.desc,
      price: Number(itemData.price) || 0,
      category: itemData.category || "Mains",
      available: true,
    };
    const next = vendors.map((v) => (v.id !== vendorId ? v : { ...v, items: [...v.items, newItem] }));
    await saveVendors(next);
    setAddItemForm(null);
  };

  const managingVendor = vendors.find((v) => v.id === managingVendorId);
  const vendorOrders = orders
    .filter((o) => o.vendorId === managingVendorId)
    .sort((a, b) => b.placedAt - a.placedAt);
  const activeVendorOrders = vendorOrders.filter((o) => o.status !== "completed");
  const completedVendorOrders = vendorOrders.filter((o) => o.status === "completed");

  const myOrders = orders.filter((o) => myOrderIds.includes(o.id)).sort((a, b) => b.placedAt - a.placedAt);

  const filteredVendors = vendors.filter((v) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return v.name.toLowerCase().includes(q) || v.items.some((it) => it.name.toLowerCase().includes(q));
  });

  const activeVendor = activeVendorId ? vendors.find((v) => v.id === activeVendorId) : null;

  // -------------------------------------------------------------------------
  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 font-sans pb-24">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-emerald-900 text-white">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-amber-500 text-emerald-950 rounded-lg p-1.5">
              <Ticket size={18} strokeWidth={2.5} />
            </div>
            <div>
              <p className="font-serif font-bold text-lg leading-tight">ChopQueue</p>
              <p className="text-[11px] text-emerald-200 leading-tight">USTED Campus Food · Kumasi</p>
            </div>
          </div>
          {view === "order" && (
            <button
              onClick={() => setCartOpen(true)}
              className="relative bg-amber-500 hover:bg-amber-400 transition text-emerald-950 rounded-full p-2.5"
              aria-label="Open cart"
            >
              <ShoppingCart size={18} strokeWidth={2.5} />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-orange-700 text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
          )}
        </div>
        {/* Nav */}
        <div className="max-w-3xl mx-auto px-4 pb-3 flex gap-2">
          {[
            { id: "order", label: "Order food", icon: Store },
            { id: "myorders", label: "My orders", icon: Ticket },
            { id: "vendor", label: "Vendor dashboard", icon: ChefHat },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => { setView(id); setActiveVendorId(null); }}
              className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full transition ${
                view === id ? "bg-white text-emerald-900" : "bg-emerald-800 text-emerald-100 hover:bg-emerald-700"
              }`}
            >
              <Icon size={13} /> {label}
            </button>
          ))}
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 pt-5">
        {/* ---------------- ORDER VIEW ---------------- */}
        {view === "order" && !activeVendor && (
          <div>
            <div className="relative mb-4">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search vendors or dishes…"
                className="w-full bg-white border border-stone-300 rounded-full pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-800"
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {filteredVendors.map((v) => {
                const a = ACCENTS[v.accent];
                const availableCount = v.items.filter((it) => it.available).length;
                return (
                  <button
                    key={v.id}
                    onClick={() => setActiveVendorId(v.id)}
                    className="text-left bg-white rounded-2xl border border-stone-200 overflow-hidden hover:shadow-md transition group"
                  >
                    <div className={`h-2 ${a.bar}`} />
                    <div className="p-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-serif font-bold text-lg">{v.name}</p>
                          <p className="text-xs text-stone-500">{v.tag}</p>
                        </div>
                        <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${a.chip}`}>
                          {availableCount} on menu
                        </span>
                      </div>
                      <p className="text-xs text-stone-400 mt-3 group-hover:text-stone-600 transition">
                        View menu →
                      </p>
                    </div>
                  </button>
                );
              })}
              {filteredVendors.length === 0 && (
                <p className="col-span-2 text-center text-stone-400 py-10 text-sm">No vendors or dishes match "{search}".</p>
              )}
            </div>
          </div>
        )}

        {view === "order" && activeVendor && (
          <div>
            <button onClick={() => setActiveVendorId(null)} className="flex items-center gap-1.5 text-sm text-stone-600 mb-3 hover:text-stone-900">
              <ArrowLeft size={15} /> All vendors
            </button>
            <div className={`rounded-2xl p-4 mb-4 ${ACCENTS[activeVendor.accent].soft}`}>
              <p className="font-serif font-bold text-2xl">{activeVendor.name}</p>
              <p className="text-sm text-stone-600">{activeVendor.tag}</p>
              {cart.length > 0 && cartVendorId !== activeVendor.id && (
                <p className="text-xs text-orange-700 mt-2 font-medium">
                  Your cart has items from {vendors.find((v) => v.id === cartVendorId)?.name}. Adding here will start a new cart.
                </p>
              )}
            </div>
            {["Mains", "Snacks", "Drinks"].map((cat) => {
              const items = activeVendor.items.filter((it) => it.category === cat);
              if (items.length === 0) return null;
              return (
                <div key={cat} className="mb-5">
                  <p className="text-xs font-bold uppercase tracking-wide text-stone-400 mb-2">{cat}</p>
                  <div className="space-y-2">
                    {items.map((it) => {
                      const inCart = cart.find((c) => c.itemId === it.id && c.vendorId === activeVendor.id);
                      return (
                        <div key={it.id} className={`bg-white border border-stone-200 rounded-xl p-3 flex items-center justify-between gap-3 ${!it.available ? "opacity-50" : ""}`}>
                          <div className="min-w-0">
                            <p className="font-semibold text-sm">{it.name}</p>
                            <p className="text-xs text-stone-500 truncate">{it.desc}</p>
                            <p className="text-sm font-bold mt-1">{GHS(it.price)}</p>
                          </div>
                          {!it.available ? (
                            <span className="text-[11px] font-semibold text-stone-400 flex items-center gap-1 shrink-0">
                              <CircleSlash size={12} /> Sold out
                            </span>
                          ) : inCart ? (
                            <div className="flex items-center gap-2 shrink-0">
                              <button onClick={() => changeQty(it.id, -1)} className="w-7 h-7 rounded-full bg-stone-100 flex items-center justify-center hover:bg-stone-200">
                                <Minus size={13} />
                              </button>
                              <span className="w-4 text-center text-sm font-semibold">{inCart.qty}</span>
                              <button onClick={() => addToCart(activeVendor, it)} className="w-7 h-7 rounded-full bg-emerald-800 text-white flex items-center justify-center hover:bg-emerald-700">
                                <Plus size={13} />
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => addToCart(activeVendor, it)}
                              className="shrink-0 flex items-center gap-1 text-xs font-bold bg-emerald-800 text-white px-3 py-2 rounded-full hover:bg-emerald-700 transition"
                            >
                              <Plus size={13} /> Add
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ---------------- MY ORDERS VIEW ---------------- */}
        {view === "myorders" && (
          <div className="space-y-3">
            {myOrders.length === 0 && (
              <div className="text-center py-16">
                <Ticket className="mx-auto text-stone-300 mb-3" size={32} />
                <p className="text-stone-500 text-sm">No tickets yet. Place an order to see it here.</p>
              </div>
            )}
            {myOrders.map((o) => (
              <OrderTicket key={o.id} order={o} />
            ))}
          </div>
        )}

        {/* ---------------- VENDOR DASHBOARD ---------------- */}
        {view === "vendor" && (
          <div>
            <div className="flex items-center gap-2 mb-4">
              <ChefHat size={16} className="text-stone-500" />
              <label className="text-xs text-stone-500 font-medium">Managing:</label>
              <select
                value={managingVendorId}
                onChange={(e) => setManagingVendorId(e.target.value)}
                className="text-sm font-semibold bg-white border border-stone-300 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-emerald-800"
              >
                {vendors.map((v) => (
                  <option key={v.id} value={v.id}>{v.name}</option>
                ))}
              </select>
            </div>

            <div className="flex gap-2 mb-4">
              {[
                { id: "orders", label: `Orders (${activeVendorOrders.length})` },
                { id: "menu", label: "Menu" },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setVendorTab(t.id)}
                  className={`text-xs font-bold px-3 py-1.5 rounded-full transition ${
                    vendorTab === t.id ? "bg-emerald-800 text-white" : "bg-white border border-stone-300 text-stone-600"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {vendorTab === "orders" && (
              <div className="space-y-3">
                {activeVendorOrders.length === 0 && (
                  <p className="text-center text-stone-400 text-sm py-10">No active orders right now.</p>
                )}
                {activeVendorOrders.map((o) => (
                  <div key={o.id} className="bg-white border border-stone-200 rounded-xl p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-serif font-bold text-lg">{o.id}</p>
                        <p className="text-xs text-stone-500 flex items-center gap-1 mt-0.5">
                          <Clock size={12} /> {new Date(o.placedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} · {o.pickupTime}
                        </p>
                        <p className="text-xs text-stone-500 flex items-center gap-1">
                          <MapPin size={12} /> {o.location}
                        </p>
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${
                        o.status === "placed" ? "bg-orange-100 text-orange-800" :
                        o.status === "preparing" ? "bg-amber-100 text-amber-800" :
                        "bg-emerald-100 text-emerald-800"
                      }`}>
                        {STATUS_LABEL[o.status]}
                      </span>
                    </div>
                    <div className="mt-3 space-y-1 text-sm border-t border-stone-100 pt-2">
                      {o.items.map((it) => (
                        <div key={it.id} className="flex justify-between text-stone-700">
                          <span>{it.qty}× {it.name}</span>
                          <span>{GHS(it.price * it.qty)}</span>
                        </div>
                      ))}
                    </div>
                    {o.note && <p className="text-xs text-stone-500 mt-2 italic">Note: {o.note}</p>}
                    <div className="flex items-center justify-between mt-3 pt-2 border-t border-stone-100">
                      <p className="font-bold text-sm">{GHS(o.total)}</p>
                      {STATUS_NEXT_LABEL[o.status] && (
                        <button
                          onClick={() => advanceStatus(o.id)}
                          className="flex items-center gap-1.5 text-xs font-bold bg-emerald-800 text-white px-3 py-2 rounded-full hover:bg-emerald-700 transition"
                        >
                          <Check size={13} /> {STATUS_NEXT_LABEL[o.status]}
                        </button>
                      )}
                    </div>
                  </div>
                ))}

                {completedVendorOrders.length > 0 && (
                  <details className="pt-2">
                    <summary className="text-xs font-semibold text-stone-400 cursor-pointer">
                      Completed today ({completedVendorOrders.length})
                    </summary>
                    <div className="space-y-2 mt-2">
                      {completedVendorOrders.map((o) => (
                        <div key={o.id} className="flex items-center justify-between bg-stone-100 rounded-lg px-3 py-2 text-xs text-stone-500">
                          <span className="flex items-center gap-1.5"><PackageCheck size={13} /> {o.id}</span>
                          <span>{GHS(o.total)}</span>
                        </div>
                      ))}
                    </div>
                  </details>
                )}
              </div>
            )}

            {vendorTab === "menu" && (
              <div>
                <div className="space-y-2 mb-4">
                  {managingVendor.items.map((it) => (
                    <div key={it.id} className="bg-white border border-stone-200 rounded-xl p-3 flex items-center gap-3">
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm">{it.name}</p>
                        <p className="text-xs text-stone-500 truncate">{it.desc}</p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <span className="text-xs text-stone-500">GH₵</span>
                        <input
                          type="number"
                          value={it.price}
                          onChange={(e) => updateItemPrice(managingVendorId, it.id, Number(e.target.value))}
                          className="w-16 text-sm font-semibold border border-stone-300 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-emerald-800"
                        />
                      </div>
                      <button
                        onClick={() => toggleAvailability(managingVendorId, it.id)}
                        className={`shrink-0 text-[11px] font-bold px-2.5 py-1.5 rounded-full transition flex items-center gap-1 ${
                          it.available ? "bg-emerald-100 text-emerald-800" : "bg-stone-200 text-stone-500"
                        }`}
                      >
                        {it.available ? <Flame size={12} /> : <CircleSlash size={12} />}
                        {it.available ? "Available" : "Sold out"}
                      </button>
                    </div>
                  ))}
                </div>

                {addItemForm === managingVendorId ? (
                  <AddItemForm
                    onCancel={() => setAddItemForm(null)}
                    onSave={(data) => addMenuItem(managingVendorId, data)}
                  />
                ) : (
                  <button
                    onClick={() => setAddItemForm(managingVendorId)}
                    className="w-full flex items-center justify-center gap-1.5 text-xs font-bold border-2 border-dashed border-stone-300 text-stone-500 rounded-xl py-3 hover:border-emerald-800 hover:text-emerald-800 transition"
                  >
                    <Plus size={14} /> Add menu item
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </main>

      {/* ---------------- CART DRAWER ---------------- */}
      {cartOpen && (
        <div className="fixed inset-0 z-30 flex justify-end">
          <div className="absolute inset-0 bg-black/40" onClick={() => setCartOpen(false)} />
          <div className="relative bg-stone-50 w-full max-w-sm h-full overflow-y-auto shadow-xl flex flex-col">
            <div className="bg-emerald-900 text-white p-4 flex items-center justify-between">
              <p className="font-serif font-bold text-lg">Your cart</p>
              <button onClick={() => setCartOpen(false)} className="p-1 hover:bg-emerald-800 rounded-full">
                <X size={18} />
              </button>
            </div>
            <div className="p-4 flex-1">
              {cart.length === 0 ? (
                <p className="text-sm text-stone-400 text-center py-10">Your cart is empty.</p>
              ) : (
                <>
                  <p className="text-xs font-semibold text-stone-500 mb-2">{cart[0].vendorName}</p>
                  <div className="space-y-2 mb-5">
                    {cart.map((c) => (
                      <div key={c.itemId} className="bg-white border border-stone-200 rounded-xl p-3 flex items-center justify-between">
                        <div>
                          <p className="text-sm font-semibold">{c.name}</p>
                          <p className="text-xs text-stone-500">{GHS(c.price)} each</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button onClick={() => changeQty(c.itemId, -1)} className="w-6 h-6 rounded-full bg-stone-100 flex items-center justify-center">
                            <Minus size={12} />
                          </button>
                          <span className="w-4 text-center text-sm font-semibold">{c.qty}</span>
                          <button onClick={() => changeQty(c.itemId, 1)} className="w-6 h-6 rounded-full bg-emerald-800 text-white flex items-center justify-center">
                            <Plus size={12} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="text-xs font-semibold text-stone-500">Pickup location</label>
                      <input
                        value={checkoutInfo.location}
                        onChange={(e) => setCheckoutInfo({ ...checkoutInfo, location: e.target.value })}
                        placeholder="e.g. Opoku Ware Hall, Main Gate"
                        className="w-full mt-1 bg-white border border-stone-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-800"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-stone-500">Pickup time</label>
                      <select
                        value={checkoutInfo.pickupTime}
                        onChange={(e) => setCheckoutInfo({ ...checkoutInfo, pickupTime: e.target.value })}
                        className="w-full mt-1 bg-white border border-stone-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-800"
                      >
                        <option>As soon as possible</option>
                        <option>In 30 minutes</option>
                        <option>In 1 hour</option>
                        <option>At lunch break (12:30pm)</option>
                        <option>After class (4:30pm)</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-stone-500">Note (optional)</label>
                      <input
                        value={checkoutInfo.note}
                        onChange={(e) => setCheckoutInfo({ ...checkoutInfo, note: e.target.value })}
                        placeholder="e.g. extra shito, no onions"
                        className="w-full mt-1 bg-white border border-stone-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-800"
                      />
                    </div>
                  </div>
                </>
              )}
            </div>
            {cart.length > 0 && (
              <div className="p-4 border-t border-stone-200 bg-white">
                <div className="flex justify-between text-sm mb-3">
                  <span className="text-stone-500">Total</span>
                  <span className="font-bold text-lg">{GHS(cartTotal)}</span>
                </div>
                <button
                  onClick={placeOrder}
                  className="w-full bg-amber-500 hover:bg-amber-400 text-emerald-950 font-bold text-sm py-3 rounded-full transition"
                >
                  Place order
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ---------------- ORDER CONFIRMED MODAL ---------------- */}
      {confirmedOrder && (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setConfirmedOrder(null)} />
          <div className="relative w-full max-w-sm">
            <div className="text-center mb-3">
              <p className="text-white font-serif font-bold text-lg">Order placed!</p>
              <p className="text-stone-200 text-xs">Show this ticket at pickup</p>
            </div>
            <OrderTicket order={confirmedOrder} />
            <button
              onClick={() => { setConfirmedOrder(null); setView("myorders"); }}
              className="w-full mt-3 bg-amber-500 hover:bg-amber-400 text-emerald-950 font-bold text-sm py-3 rounded-full transition"
            >
              View my orders
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function AddItemForm({ onSave, onCancel }) {
  const [form, setForm] = useState({ name: "", desc: "", price: "", category: "Mains" });
  return (
    <div className="bg-white border border-stone-200 rounded-xl p-4 space-y-2">
      <input
        placeholder="Dish name"
        value={form.name}
        onChange={(e) => setForm({ ...form, name: e.target.value })}
        className="w-full border border-stone-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-800"
      />
      <input
        placeholder="Short description"
        value={form.desc}
        onChange={(e) => setForm({ ...form, desc: e.target.value })}
        className="w-full border border-stone-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-800"
      />
      <div className="flex gap-2">
        <input
          type="number"
          placeholder="Price (GH₵)"
          value={form.price}
          onChange={(e) => setForm({ ...form, price: e.target.value })}
          className="flex-1 border border-stone-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-800"
        />
        <select
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
          className="border border-stone-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-800"
        >
          <option>Mains</option>
          <option>Snacks</option>
          <option>Drinks</option>
        </select>
      </div>
      <div className="flex gap-2 pt-1">
        <button onClick={onCancel} className="flex-1 text-xs font-bold text-stone-500 border border-stone-300 rounded-full py-2">
          Cancel
        </button>
        <button
          onClick={() => form.name && onSave(form)}
          className="flex-1 text-xs font-bold text-white bg-emerald-800 rounded-full py-2 hover:bg-emerald-700"
        >
          Add item
        </button>
      </div>
    </div>
  );
}
