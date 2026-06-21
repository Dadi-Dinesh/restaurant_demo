"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Search, ShoppingBag, Flame, Star, Sparkles, Filter, ChevronRight, CheckCircle, Percent, AlertCircle, Grid3X3 } from "lucide-react";
import { MenuItem, Offer } from "@/lib/db";

export default function MenuPage() {
  const router = useRouter();
  const [tableNumber, setTableNumber] = useState<string | null>(null);
  
  // Data State
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [cart, setCart] = useState<any[]>([]);
  
  // Filters State
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [vegOnly, setVegOnly] = useState<boolean | null>(null); // null = all, true = veg, false = non-veg
  
  // Notification State
  const [addedItemName, setAddedItemName] = useState<string | null>(null);

  useEffect(() => {
    // Check table selection
    const savedTable = localStorage.getItem("dhaba_table_number");
    if (!savedTable) {
      router.push("/table-select");
      return;
    }
    setTableNumber(savedTable);

    // Load initial cart
    const savedCart = localStorage.getItem("dhaba_cart");
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch {
        setCart([]);
      }
    }

    // Fetch menu and offers
    const loadData = async () => {
      try {
        const menuRes = await fetch("/api/menu");
        const menuData = await menuRes.json();
        setMenuItems(menuData || []);

        const offersRes = await fetch("/api/offers");
        const offersData = await offersRes.json();
        setOffers(offersData || []);
      } catch (error) {
        console.error("Failed to fetch menu items", error);
      }
    };

    loadData();
  }, [router]);

  const addToCart = (item: MenuItem) => {
    const updatedCart = [...cart];
    const existingIndex = updatedCart.findIndex((c) => c.id === item.id);

    if (existingIndex !== -1) {
      updatedCart[existingIndex].quantity += 1;
    } else {
      updatedCart.push({
        id: item.id,
        name: item.name,
        price: item.price,
        isVeg: item.isVeg,
        quantity: 1,
      });
    }

    setCart(updatedCart);
    localStorage.setItem("dhaba_cart", JSON.stringify(updatedCart));

    // Dispatch global event for navbar update
    window.dispatchEvent(new Event("cartUpdated"));

    // Toast notification
    setAddedItemName(item.name);
    setTimeout(() => {
      setAddedItemName(null);
    }, 2000);
  };

  const getCartTotal = () => {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  };

  const getCartCount = () => {
    return cart.reduce((sum, item) => sum + item.quantity, 0);
  };

  // Filter Logic
  const filteredItems = menuItems.filter((item) => {
    if (!item.available) return false;
    
    // Category Match
    if (selectedCategory !== "all" && item.category !== selectedCategory) {
      return false;
    }

    // Veg / Non-Veg Match
    if (vegOnly !== null && item.isVeg !== vegOnly) {
      return false;
    }

    // Search Query Match
    if (
      searchQuery &&
      !item.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !item.description.toLowerCase().includes(searchQuery.toLowerCase())
    ) {
      return false;
    }

    return true;
  });

  const categories = [
    { id: "all", label: "Full Menu" },
    { id: "starters", label: "Starters" },
    { id: "biryani", label: "Biryani" },
    { id: "curries", label: "Curries" },
    { id: "tandoori", label: "Tandoori" },
    { id: "beverages", label: "Beverages" },
    { id: "desserts", label: "Desserts" },
  ];

  // AI suggestions list
  const aiRecommended = menuItems.filter((item) => item.aiRecommended && item.available);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 pb-32">
      {/* Table Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-3xl border border-orange-500/10 bg-gradient-to-r from-stone-900 via-stone-900/60 to-stone-950 mb-8">
        <div>
          <div className="flex items-center gap-1.5 text-xs text-orange-400 font-bold">
            <Grid3X3 className="h-3.5 w-3.5" />
            <span>SREE NOOKAMBIKA FAMILY DHABA</span>
          </div>
          <h1 className="text-xl font-extrabold text-white mt-1">
            Now Dining at Table <span className="text-amber-500 text-glow">{tableNumber}</span>
          </h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Select items to add to your order. We deliver fresh and piping hot to your table.
          </p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto flex-wrap">
          <button
            onClick={() => setVegOnly(null)}
            className={`flex-1 sm:flex-initial text-center rounded-xl px-3 py-2 text-xs font-bold transition-all border ${
              vegOnly === null ? "bg-stone-850 text-amber-500 border-stone-800" : "bg-stone-950 text-stone-500 border-transparent hover:text-stone-300"
            }`}
          >
            All Food
          </button>
          <button
            onClick={() => setVegOnly(true)}
            className={`flex-1 sm:flex-initial rounded-xl px-3 py-2 text-xs font-bold transition-all flex items-center justify-center gap-1 border ${
              vegOnly === true
                ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/35"
                : "bg-stone-950 text-stone-500 border-transparent hover:text-stone-300"
            }`}
          >
            <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
            Veg Only
          </button>
          <button
            onClick={() => setVegOnly(false)}
            className={`flex-1 sm:flex-initial rounded-xl px-3 py-2 text-xs font-bold transition-all flex items-center justify-center gap-1 border ${
              vegOnly === false
                ? "bg-red-500/15 text-red-400 border-red-500/35"
                : "bg-stone-950 text-stone-500 border-transparent hover:text-stone-300"
            }`}
          >
            <span className="h-2 w-2 rounded-full bg-red-500 shrink-0" />
            Non-Veg
          </button>
        </div>
      </div>

      {/* Offers Banner Section */}
      {offers.length > 0 && (
        <div className="mb-8">
          <div className="flex items-center gap-1.5 text-xs font-bold text-stone-400 mb-3 tracking-wider uppercase">
            <Percent className="h-4 w-4 text-orange-400" />
            <span>Today's Special Offers</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {offers.map((offer) => (
              <div
                key={offer.id}
                className="p-4 rounded-2xl border border-stone-850 bg-stone-900/40 hover:bg-stone-900/60 transition-colors flex items-start gap-3"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-orange-500/10 border border-orange-500/20 text-orange-400">
                  <Percent className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-stone-200">{offer.title}</h3>
                  <p className="text-[10px] text-stone-500 mt-0.5 leading-relaxed">{offer.description}</p>
                  <span className="inline-block mt-2 text-[9px] font-extrabold uppercase bg-stone-950 px-2 py-0.5 rounded text-amber-500 tracking-wider">
                    CODE: {offer.code}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* AI Recommendation Section */}
      {aiRecommended.length > 0 && (
        <div className="mb-8 p-5 rounded-3xl border border-orange-500/10 bg-orange-500/[0.02] relative overflow-hidden">
          <div className="absolute top-0 right-0 h-40 w-40 rounded-full bg-orange-600/5 blur-[50px] pointer-events-none" />
          <div className="flex items-center gap-1.5 text-xs font-bold text-orange-400 mb-4 tracking-wider uppercase">
            <Sparkles className="h-4 w-4 animate-pulse" />
            <span>Smart Recommendations (Dhaba Specials)</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {aiRecommended.slice(0, 4).map((item) => (
              <div
                key={item.id}
                className="group p-3 rounded-2xl border border-stone-850 bg-stone-950 hover:border-orange-500/20 transition-all flex gap-3 items-center"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-16 w-16 rounded-xl object-cover shrink-0 bg-stone-900"
                />
                <div className="flex-grow min-w-0">
                  <span className="text-[9px] text-orange-500 font-bold block">AI Choice</span>
                  <h4 className="text-xs font-bold text-stone-200 truncate mt-0.5 group-hover:text-amber-500 transition-colors">
                    {item.name}
                  </h4>
                  <div className="flex flex-wrap items-center gap-1 text-[8px] text-stone-500 font-bold mt-0.5">
                    <span>🔥 {item.calories} Cal</span>
                    <span>•</span>
                    <span>👥 Serves {item.serves}</span>
                    {item.category === "curries" && (
                      <>
                        <span>•</span>
                        <span className="text-amber-500/90 font-extrabold">🫓 {item.serves * 2} Rotis</span>
                      </>
                    )}
                  </div>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-xs font-bold text-orange-400">₹{item.price}</span>
                    <button
                      onClick={() => addToCart(item)}
                      className="rounded-lg bg-orange-500/10 hover:bg-orange-500 text-orange-400 hover:text-white font-extrabold text-[10px] px-2 py-1 transition-all"
                    >
                      + Add
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Search System (Non-sticky to save mobile height) */}
      <div className="mb-4">
        <div className="relative max-w-sm w-full">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-stone-600" />
          <input
            type="text"
            placeholder="Search biryani, tandoori, curries..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-2xl border border-stone-850 bg-stone-900/40 pl-10 pr-4 py-2.5 text-xs text-stone-200 placeholder-stone-600 focus:border-orange-500/50 focus:outline-none focus:ring-1 focus:ring-orange-500/50 transition-all"
          />
        </div>
      </div>

      {/* Sticky Categories Bar */}
      <div className="sticky top-16 z-40 bg-stone-950/95 backdrop-blur-md py-3 mb-6 border-b border-stone-900/60 overflow-x-auto no-scrollbar max-w-full">
        <div className="flex items-center gap-1.5 max-w-full">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold border transition-all ${
                selectedCategory === cat.id
                  ? "bg-gradient-to-r from-orange-500 to-amber-600 text-white border-transparent shadow-md"
                  : "bg-stone-900/55 text-stone-400 border-stone-850 hover:text-stone-200"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Food Catalogue grid */}
      {filteredItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-stone-600 gap-2">
          <AlertCircle className="h-8 w-8 text-stone-750" />
          <p className="text-sm font-semibold">No available dishes match your filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="group relative rounded-3xl border border-stone-900 bg-stone-900/30 overflow-hidden hover:border-orange-500/25 transition-all duration-300 flex flex-col justify-between"
            >
              {/* Card Top */}
              <div>
                {/* Food Image */}
                <div className="relative h-44 w-full overflow-hidden bg-stone-900">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/20 to-transparent" />

                  {/* Veg / Non-Veg Badge */}
                  <span
                    className={`absolute top-4 left-4 h-5 w-5 rounded-md flex items-center justify-center bg-stone-950/80 border text-[8px] font-extrabold ${
                      item.isVeg ? "border-emerald-500 text-emerald-500" : "border-red-500 text-red-500"
                    }`}
                  >
                    ●
                  </span>

                  {/* Rating Badge */}
                  <span className="absolute top-4 right-4 flex items-center gap-0.5 text-[10px] font-bold rounded-full bg-stone-950/85 text-amber-500 px-2 py-0.5 border border-stone-850">
                    <Star className="h-3 w-3 fill-amber-500" />
                    {item.rating}
                  </span>
                </div>

                {/* Info Content */}
                <div className="p-4">
                  <div className="flex flex-wrap items-center gap-1.5 text-[9px] font-extrabold">
                    <span className="bg-stone-900 border border-stone-800 text-stone-400 px-2 py-0.5 rounded-md">
                      {item.weight}
                    </span>
                    <span className="bg-orange-500/10 border border-orange-500/20 text-orange-400 px-2 py-0.5 rounded-md">
                      🔥 {item.calories} Cal
                    </span>
                    <span className="bg-amber-500/10 border border-amber-500/20 text-amber-500 px-2 py-0.5 rounded-md">
                      👥 Serves {item.serves}
                    </span>
                    {item.category === "curries" && (
                      <span className="bg-orange-550/15 border border-orange-500/30 text-amber-450 px-2 py-0.5 rounded-md text-glow flex items-center gap-0.5">
                        🫓 {item.serves * 2} Rotis Sufficient
                      </span>
                    )}
                  </div>
                  <h3 className="mt-1.5 font-bold text-base text-stone-200 group-hover:text-amber-500 transition-colors">
                    {item.name}
                  </h3>
                  <p className="mt-1 text-xs text-stone-500 line-clamp-2 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>

              {/* Card Footer Price & Add button */}
              <div className="p-4 pt-0 border-t border-stone-900/30 mt-auto">
                <div className="mt-3 flex items-center justify-between">
                  <div>
                    <span className="text-xs text-stone-500 block leading-none mb-0.5">Price</span>
                    <span className="text-lg font-extrabold text-orange-400">₹{item.price}</span>
                  </div>
                  <button
                    onClick={() => addToCart(item)}
                    className="rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs px-4 py-2 flex items-center gap-1 transition-all active:scale-[0.97]"
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Item Added Toast Popups (Positioned at the top to avoid bottom drawer overlap) */}
      <AnimatePresence>
        {addedItemName && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 left-4 right-4 sm:left-auto sm:right-8 sm:w-auto z-50 rounded-2xl border border-emerald-500/20 bg-emerald-950/95 p-3 text-xs text-emerald-400 flex items-center justify-center gap-1.5 shadow-xl shadow-black/30 backdrop-blur-sm"
          >
            <CheckCircle className="h-4.5 w-4.5 shrink-0" />
            <span>Added <strong>{addedItemName}</strong> to cart!</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Sticky Bottom Cart Drawer */}
      <AnimatePresence>
        {cart.length > 0 && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
            className="fixed bottom-0 left-0 right-0 z-50 p-4 bg-stone-950/90 border-t border-orange-500/25 shadow-2xl backdrop-blur-md"
          >
            <div className="mx-auto max-w-7xl flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
              <div className="flex items-center justify-between sm:justify-start gap-3 w-full sm:w-auto">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-500/10 border border-orange-500/20 text-orange-500 shadow-inner">
                    <ShoppingBag className="h-5.5 w-5.5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-stone-200">
                        {getCartCount()} {getCartCount() === 1 ? "Item" : "Items"} Added
                      </span>
                      <span className="text-[10px] text-stone-500 bg-stone-900 px-1.5 py-0.5 rounded font-bold uppercase">
                        Table {tableNumber}
                      </span>
                    </div>
                    <span className="text-sm font-extrabold text-orange-400">
                      Total: ₹{getCartTotal()}{" "}
                      <span className="text-[10px] text-stone-600 font-semibold">(Excl. taxes)</span>
                    </span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => router.push("/cart")}
                className="w-full sm:w-auto rounded-2xl bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-bold text-xs py-3 px-6 shadow-lg shadow-orange-500/20 flex items-center justify-center gap-1.5 transition-all"
              >
                <span>View Order Details</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
