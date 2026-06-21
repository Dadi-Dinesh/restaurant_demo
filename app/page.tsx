"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Flame, QrCode, ClipboardCheck, Clock, ShieldCheck, Star, ArrowRight, Sparkles, AlertCircle, ShoppingBag } from "lucide-react";

// Mock popular food showcase cards
const POPULAR_DISHES = [
  {
    name: "Special Dum Chicken Biryani",
    category: "Biryani",
    price: "₹360",
    rating: "4.9",
    image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80",
    isVeg: false,
    tag: "Best Seller"
  },
  {
    name: "Kaju Paneer Tikka Masala",
    category: "Curry",
    price: "₹320",
    rating: "4.8",
    image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=600&q=80",
    isVeg: true,
    tag: "Trending"
  },
  {
    name: "Sweet Lassi (Chilled)",
    category: "Beverages",
    price: "₹90",
    rating: "4.8",
    image: "https://images.unsplash.com/photo-1553530666-ba11a7da3888?auto=format&fit=crop&w=600&q=80",
    isVeg: true,
    tag: "Local Favorite"
  }
];

export default function LandingPage() {
  const router = useRouter();
  const [demoTable, setDemoTable] = useState("");
  const [error, setError] = useState("");
  const [activeMode, setActiveMode] = useState<"dine_in" | "takeaway">("dine_in");

  const handleStartTakeaway = () => {
    localStorage.setItem("dhaba_table_number", "takeaway");
    localStorage.setItem("dhaba_order_type", "takeaway");
    router.push("/menu");
  };

  const handleSimulateScan = (e: React.FormEvent) => {
    e.preventDefault();
    const tableNum = parseInt(demoTable);
    if (!tableNum || tableNum < 1 || tableNum > 12) {
      setError("Please enter a valid table number between 1 and 12.");
      return;
    }
    // Set table in localStorage and go to menu
    localStorage.setItem("dhaba_table_number", tableNum.toString());
    localStorage.setItem("dhaba_order_type", "dine_in");
    
    // Set table to occupied via API
    fetch("/api/tables", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: tableNum, status: "occupied" })
    });

    router.push("/menu");
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const itemVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 100 } }
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-stone-950 pb-20">
      {/* Decorative Radial Gradients */}
      <div className="absolute top-0 left-1/4 h-[500px] w-[500px] rounded-full bg-orange-600/10 blur-[120px] pointer-events-none" />
      <div className="absolute top-1/2 right-1/4 h-[600px] w-[600px] rounded-full bg-amber-500/5 blur-[150px] pointer-events-none" />

      {/* Hero Section */}
      <section className="relative pt-10 pb-20 md:pt-16 md:pb-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-1.5 rounded-full border border-orange-500/20 bg-orange-500/5 px-4 py-1.5 text-xs font-bold text-orange-400 mb-6"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Smart QR Dining Experience</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.6 }}
            className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl md:text-6xl max-w-4xl mx-auto leading-tight"
          >
            Sree Nookambika <br className="sm:hidden" />
            <span className="bg-gradient-to-r from-amber-500 via-orange-500 to-amber-200 bg-clip-text text-transparent text-glow">
              Family Dhaba
            </span>
          </motion.h1>

          {/* Interactive Simulation CTA Box */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="mt-10 max-w-md mx-auto p-6 rounded-3xl border border-stone-850 bg-stone-900/60 shadow-xl backdrop-blur-md"
          >
            {/* Segment Controls */}
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-stone-950 border border-stone-850 rounded-2xl mb-5">
              <button
                type="button"
                onClick={() => setActiveMode("dine_in")}
                className={`py-2 px-3 text-xs font-bold rounded-xl transition-all ${
                  activeMode === "dine_in"
                    ? "bg-gradient-to-r from-orange-500 to-amber-600 text-white shadow-md"
                    : "text-stone-400 hover:text-stone-200"
                }`}
              >
                Dine In (Table QR)
              </button>
              <button
                type="button"
                onClick={() => setActiveMode("takeaway")}
                className={`py-2 px-3 text-xs font-bold rounded-xl transition-all ${
                  activeMode === "takeaway"
                    ? "bg-gradient-to-r from-orange-500 to-amber-600 text-white shadow-md"
                    : "text-stone-400 hover:text-stone-200"
                }`}
              >
                Takeaway Portal
              </button>
            </div>

            {activeMode === "dine_in" ? (
              <>
                <h3 className="text-sm font-bold text-stone-300 uppercase tracking-wider flex items-center justify-center gap-1.5 mb-4">
                  <QrCode className="h-4.5 w-4.5 text-orange-400" />
                  Simulate Table Scan
                </h3>
                <form onSubmit={handleSimulateScan} className="flex flex-col gap-3">
                  <div className="flex gap-2">
                    <input
                      type="number"
                      placeholder="Enter Table No. (1-12)"
                      value={demoTable}
                      onChange={(e) => {
                        setDemoTable(e.target.value);
                        setError("");
                      }}
                      className="flex-1 rounded-2xl border border-stone-800 bg-stone-950 px-4 py-3 text-sm text-stone-100 placeholder-stone-600 focus:border-orange-500/50 focus:outline-none focus:ring-1 focus:ring-orange-500/50 transition-colors"
                    />
                    <button
                      type="submit"
                      className="rounded-2xl bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-bold text-sm px-5 py-3 shadow-lg shadow-orange-500/10 flex items-center gap-1.5 transition-all active:scale-[0.98]"
                    >
                      Enter <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                  {error && (
                    <div className="text-[11px] text-red-500 flex items-center justify-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      <span>{error}</span>
                    </div>
                  )}
                </form>
                <div className="mt-4 pt-4 border-t border-stone-850/50 flex justify-between items-center text-[11px] text-stone-555 font-semibold">
                  <span>OR browse tables:</span>
                  <Link
                    href="/table-select"
                    className="text-amber-500 hover:underline flex items-center gap-0.5"
                  >
                    Table Selector Page →
                  </Link>
                </div>
              </>
            ) : (
              <div className="space-y-4 text-center py-2">
                <h3 className="text-sm font-bold text-stone-300 uppercase tracking-wider flex items-center justify-center gap-1.5">
                  <ShoppingBag className="h-4.5 w-4.5 text-orange-400" />
                  Self-Pickup Portal
                </h3>
                <p className="text-xs text-stone-500 leading-relaxed">
                  Skip the table queue! Place your takeaway order directly and pick up fresh cooked hot food from our counter.
                </p>
                <button
                  type="button"
                  onClick={handleStartTakeaway}
                  className="w-full rounded-2xl bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-bold text-sm py-3 px-5 shadow-lg shadow-orange-500/10 flex items-center justify-center gap-1.5 transition-all active:scale-[0.98]"
                >
                  <span>Start Takeaway Order</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </motion.div>
        </div>
      </section>

      {/* Featured Food Section */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
            <div>
              <h2 className="text-2xl font-bold text-white sm:text-3xl">Popular Dishes</h2>
              <p className="mt-2 text-stone-500 font-light text-sm">
                A preview of Sree Nookambika specialties handcrafted by traditional dhaba chefs.
              </p>
            </div>
            <Link
              href="/menu"
              className="mt-4 md:mt-0 text-amber-500 hover:text-amber-400 font-bold text-sm flex items-center gap-1 transition-all"
            >
              Explore Full Menu <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {POPULAR_DISHES.map((dish, i) => (
              <div
                key={i}
                className="group relative rounded-3xl border border-stone-900 bg-stone-900/30 overflow-hidden hover:border-orange-500/25 transition-all duration-300"
              >
                {/* Food Image */}
                <div className="relative h-48 w-full overflow-hidden bg-stone-900">
                  <img
                    src={dish.image}
                    alt={dish.name}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/20 to-transparent" />
                  
                  {/* Tag badge */}
                  <span className="absolute top-4 left-4 rounded-xl bg-orange-600/90 backdrop-blur-sm text-[10px] font-bold text-white px-2.5 py-1">
                    {dish.tag}
                  </span>

                  {/* Veg / Non-Veg Badge */}
                  <span
                    className={`absolute top-4 right-4 h-5 w-5 rounded-md flex items-center justify-center bg-stone-950/80 border text-[8px] font-extrabold ${
                      dish.isVeg ? "border-emerald-500 text-emerald-500" : "border-red-500 text-red-500"
                    }`}
                  >
                    ●
                  </span>
                </div>

                {/* Content */}
                <div className="p-5">
                  <div className="flex items-center justify-between text-xs text-stone-500 font-bold">
                    <span>{dish.category}</span>
                    <span className="flex items-center gap-0.5 text-amber-500">
                      <Star className="h-3 w-3 fill-amber-500" />
                      {dish.rating}
                    </span>
                  </div>
                  <h3 className="mt-2 font-bold text-base text-stone-200 group-hover:text-amber-500 transition-colors">
                    {dish.name}
                  </h3>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-lg font-extrabold text-orange-400">{dish.price}</span>
                    <Link
                      href="/menu"
                      className="rounded-xl border border-stone-800 hover:border-orange-500/30 px-3 py-1.5 text-xs text-stone-300 hover:text-orange-400 font-bold transition-all"
                    >
                      Add To Order
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Digital Advantages (SaaS features) */}
      <section className="py-16 border-t border-stone-900 bg-stone-900/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className="text-xs font-bold text-orange-500 uppercase tracking-widest">
                Modern Dining Advantage
              </span>
              <h2 className="mt-3 text-3xl font-extrabold text-white leading-tight">
                Traditional Taste, <br />
                <span className="bg-gradient-to-r from-orange-400 to-amber-200 bg-clip-text text-transparent">
                  Fintech-Grade Convenience
                </span>
              </h2>
              <p className="mt-4 text-stone-400 text-sm font-light leading-relaxed">
                Enjoy the rich butter-laden curries of the traditional dhaba backed by modern smartphone integration. Track cooking timers, easily call servers, split bills, and give feedback per item instantly.
              </p>

              <div className="mt-8 space-y-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-orange-500/10 text-orange-500">
                    <ShieldCheck className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-xs text-stone-200">Contactless & Hygienic</h4>
                    <p className="text-[11px] text-stone-500 mt-0.5">
                      No dirty paper menus. Order directly on your own personal device.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-orange-500/10 text-orange-500">
                    <Star className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-xs text-stone-200">AI-Powered Recommendations</h4>
                    <p className="text-[11px] text-stone-500 mt-0.5">
                      Get smart suggestions based on weather, peak hours, and dining preferences.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* App UI mock image or design card */}
            <div className="relative rounded-3xl border border-stone-850 bg-stone-900/40 p-6 shadow-2xl flex flex-col justify-between overflow-hidden h-72">
              <div className="absolute -top-10 -right-10 h-40 w-40 rounded-full bg-orange-500/10 blur-[40px]" />
              <div className="flex items-center justify-between border-b border-stone-850 pb-4">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
                  <span className="text-xs font-bold text-stone-300">Live Kitchen Queue</span>
                </div>
                <span className="text-[10px] text-stone-500 font-semibold">Table 5</span>
              </div>

              {/* Steps timeline mock */}
              <div className="space-y-4 my-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-5 w-5 items-center justify-center rounded-full bg-orange-500 text-[10px] font-bold text-white">✓</div>
                  <span className="text-xs text-stone-200 font-bold">Order Received</span>
                  <span className="text-[10px] text-stone-500 ml-auto">12:30 PM</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex h-5 w-5 items-center justify-center rounded-full bg-orange-500 text-[10px] font-bold text-white">✓</div>
                  <span className="text-xs text-stone-200 font-bold">Preparing (Dhaba Dum Oven)</span>
                  <span className="text-[10px] text-stone-500 ml-auto">12:32 PM</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex h-5 w-5 items-center justify-center rounded-full border border-orange-500/30 text-[10px] font-bold text-orange-500 animate-pulse">3</div>
                  <span className="text-xs text-stone-300 font-semibold">Ready for pickup</span>
                  <span className="text-[10px] text-stone-600 ml-auto">Pending</span>
                </div>
              </div>

              <div className="bg-stone-950/60 p-2.5 rounded-xl border border-stone-850 flex items-center justify-between text-[11px]">
                <span className="text-stone-400">Est. Serving time:</span>
                <span className="text-orange-400 font-bold">12 mins</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl font-bold text-white sm:text-3xl mb-12">What Diners Say</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl border border-stone-900 bg-stone-900/35 text-left">
              <div className="flex gap-0.5 text-amber-500 mb-3">
                {[...Array(5)].map((_, i) => <Star key={i} className="h-3.5 w-3.5 fill-amber-500" />)}
              </div>
              <p className="text-xs text-stone-400 italic">
                "Ordering Biryani from the QR was seamless. We got our food hot in just 10 minutes and we tracked every stage. Fantastic!"
              </p>
              <h4 className="mt-4 font-bold text-xs text-stone-300">— Venkat R., Hyderabad</h4>
            </div>

            <div className="p-6 rounded-2xl border border-stone-900 bg-stone-900/35 text-left">
              <div className="flex gap-0.5 text-amber-500 mb-3">
                {[...Array(5)].map((_, i) => <Star key={i} className="h-3.5 w-3.5 fill-amber-500" />)}
              </div>
              <p className="text-xs text-stone-400 italic">
                "The fact that I can rate individual items is awesome. The paneer is 5-star material. Checked out instantly with COD!"
              </p>
              <h4 className="mt-4 font-bold text-xs text-stone-300">— Ananya Sen, Visakhapatnam</h4>
            </div>

            <div className="p-6 rounded-2xl border border-stone-900 bg-stone-900/35 text-left">
              <div className="flex gap-0.5 text-amber-500 mb-3">
                {[...Array(5)].map((_, i) => <Star key={i} className="h-3.5 w-3.5 fill-amber-500" />)}
              </div>
              <p className="text-xs text-stone-400 italic">
                "Very modern UI. Feels like a premium app. Highly intuitive dashboard for ordering side items like Naan without calling waiters."
              </p>
              <h4 className="mt-4 font-bold text-xs text-stone-300">— Rajesh Verma, Vijayawada</h4>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
