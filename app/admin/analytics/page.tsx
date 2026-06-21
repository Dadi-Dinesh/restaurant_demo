"use client";

import { useState, useEffect } from "react";
import {
  Star,
  MessageSquare,
  Search,
  SlidersHorizontal,
  ChevronRight,
  TrendingUp,
  ShoppingBag,
  DollarSign,
  TrendingDown,
  Calendar,
  Layers,
  ThumbsUp,
  ThumbsDown,
  X,
  Award,
  AlertCircle,
  Loader2
} from "lucide-react";
import { Feedback, MenuItem, Order } from "@/lib/db";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  AreaChart,
  Area
} from "recharts";

export default function AdminAnalyticsPage() {
  const [activeTab, setActiveTab] = useState<"reviews" | "business">("reviews");
  const [feedback, setFeedback] = useState<Feedback[]>([]);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  // Review Filters state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStarFilter, setSelectedStarFilter] = useState<string>("all");
  const [selectedReviewDetail, setSelectedReviewDetail] = useState<Feedback | null>(null);

  // Business Intelligence state
  const [selectedDate, setSelectedDate] = useState<string>("");

  const loadData = async () => {
    try {
      const feedRes = await fetch("/api/feedback");
      const feedData = await feedRes.json();
      setFeedback(feedData || []);

      const menuRes = await fetch("/api/menu");
      const menuData = await menuRes.json();
      setMenu(menuData || []);

      const ordersRes = await fetch("/api/orders");
      const ordersData = await ordersRes.json();
      setOrders(ordersData || []);
    } catch (err) {
      console.error("Failed to load analytics details:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Format date helper (e.g. 2026-06-05 to "Fri, Jun 5")
  const formatDateString = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
    } catch {
      return dateStr;
    }
  };

  // Get list of unique dates with orders (limit to last 10 days)
  const getAvailableDates = () => {
    const dates = new Set<string>();
    orders.forEach((o) => {
      if (o.createdAt) {
        dates.add(o.createdAt.split("T")[0]);
      }
    });
    return Array.from(dates).sort((a, b) => b.localeCompare(a)).slice(0, 10);
  };

  const datesList = getAvailableDates();

  // Set default selected date once dates list is loaded
  useEffect(() => {
    if (datesList.length > 0 && !selectedDate) {
      setSelectedDate(datesList[0]);
    }
  }, [datesList, selectedDate]);

  // Compute Daily Statistics for the selected date
  const getDailyStats = (dateStr: string) => {
    if (!dateStr) return { revenue: 0, count: 0, aov: 0, itemsSold: 0, mostSold: null, leastSold: null };

    // Filter orders on that day
    const dayOrders = orders.filter((o) => o.createdAt && o.createdAt.startsWith(dateStr));
    const servedOrders = dayOrders.filter((o) => o.status === "served");

    const revenue = dayOrders.reduce((sum, o) => sum + o.grandTotal, 0);
    const count = dayOrders.length;
    const aov = count > 0 ? Math.round((revenue / count) * 100) / 100 : 0;

    // Item count aggregator
    const itemQuantities: { [id: string]: number } = {};
    dayOrders.forEach((o) => {
      o.items.forEach((item) => {
        itemQuantities[item.id] = (itemQuantities[item.id] || 0) + item.quantity;
      });
    });

    let itemsSold = 0;
    Object.values(itemQuantities).forEach((q) => (itemsSold += q));

    // Determine Most & Least Sold items
    let mostSoldId = "";
    let mostSoldQty = 0;
    let leastSoldId = "";
    let leastSoldQty = Infinity;

    menu.forEach((m) => {
      const qty = itemQuantities[m.id] || 0;
      
      if (qty > mostSoldQty && qty > 0) {
        mostSoldQty = qty;
        mostSoldId = m.id;
      }
      
      if (qty < leastSoldQty) {
        leastSoldQty = qty;
        leastSoldId = m.id;
      }
    });

    const mostSoldItem = menu.find((m) => m.id === mostSoldId) || null;
    const leastSoldItem = menu.find((m) => m.id === leastSoldId) || null;

    return {
      revenue,
      count,
      aov,
      itemsSold,
      mostSold: mostSoldItem ? { ...mostSoldItem, quantity: mostSoldQty } : null,
      leastSold: leastSoldItem ? { ...leastSoldItem, quantity: leastSoldQty } : null,
    };
  };

  const dailyStats = getDailyStats(selectedDate);

  // Compute Multi-Day Comparison Data Table
  const getHistoricalTableData = () => {
    return datesList.map((d) => {
      const stats = getDailyStats(d);
      return {
        date: d,
        formattedDate: formatDateString(d),
        revenue: stats.revenue,
        ordersCount: stats.count,
        aov: stats.aov,
        mostSoldName: stats.mostSold ? `${stats.mostSold.name} (${stats.mostSold.quantity})` : "N/A",
        leastSoldName: stats.leastSold ? `${stats.leastSold.name} (${stats.leastSold.quantity})` : "N/A",
      };
    }).reverse(); // chronological order for graphs
  };

  const historicalData = getHistoricalTableData();

  // Reviews Tab Processing
  const getSatisfactionDistribution = () => {
    const counts = { "5★": 0, "4★": 0, "3★": 0, "2★": 0, "1★": 0 };
    feedback.forEach((f) => {
      if (f.overallRating === 5) counts["5★"] += 1;
      else if (f.overallRating === 4) counts["4★"] += 1;
      else if (f.overallRating === 3) counts["3★"] += 1;
      else if (f.overallRating === 2) counts["2★"] += 1;
      else if (f.overallRating === 1) counts["1★"] += 1;
    });

    if (feedback.length === 0) {
      return [
        { rating: "5★", count: 18 },
        { rating: "4★", count: 8 },
        { rating: "3★", count: 3 },
        { rating: "2★", count: 1 },
        { rating: "1★", count: 0 },
      ];
    }

    return Object.keys(counts).map((rating) => ({
      rating,
      count: counts[rating as keyof typeof counts],
    })).reverse();
  };

  const mostLikedDishes = () => {
    const list = [...menu];
    list.sort((a, b) => b.rating - a.rating);
    return list.slice(0, 4);
  };

  const lowestRatedDishes = () => {
    const list = [...menu];
    list.sort((a, b) => a.rating - b.rating);
    return list.slice(0, 4);
  };

  // Filter feedbacks
  const filteredFeedback = feedback.filter((f) => {
    // Star filter
    if (selectedStarFilter === "positive" && f.overallRating < 4) return false;
    if (selectedStarFilter === "critical" && f.overallRating > 2) return false;
    if (selectedStarFilter === "neutral" && f.overallRating !== 3) return false;
    if (selectedStarFilter === "5" && f.overallRating !== 5) return false;
    if (selectedStarFilter === "4" && f.overallRating !== 4) return false;

    // Search query (table number or comments text)
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const tableMatch = `table ${f.tableNumber}`.includes(q) || f.tableNumber.toString().includes(q);
      const commentMatch = f.comments?.toLowerCase().includes(q);
      return tableMatch || commentMatch;
    }

    return true;
  });

  const ratingDistribution = getSatisfactionDistribution();
  const topDishes = mostLikedDishes();
  const bottomDishes = lowestRatedDishes();

  const CHART_COLORS = ["#10b981", "#34d399", "#f59e0b", "#f97316", "#ef4444"];

  if (loading) {
    return (
      <div className="flex h-[75vh] flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 text-orange-500 animate-spin" />
        <span className="text-xs text-stone-500 font-bold uppercase tracking-wider">Syncing sentiment analytics...</span>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-orange-500">Business Control Suite</span>
          <h1 className="text-2xl font-black text-white mt-1">Dhaba Analytics & BI</h1>
          <p className="text-xs text-stone-500 mt-0.5">Track dining ratings, review log, and daily sales metrics.</p>
        </div>

        {/* Tab switchers */}
        <div className="bg-stone-900 border border-stone-850 p-1.5 rounded-2xl flex gap-1 self-start">
          <button
            onClick={() => setActiveTab("reviews")}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
              activeTab === "reviews"
                ? "bg-gradient-to-r from-orange-500 to-amber-600 text-white shadow"
                : "text-stone-400 hover:text-stone-200"
            }`}
          >
            Diner Reviews
          </button>
          <button
            onClick={() => setActiveTab("business")}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
              activeTab === "business"
                ? "bg-gradient-to-r from-orange-500 to-amber-600 text-white shadow"
                : "text-stone-400 hover:text-stone-200"
            }`}
          >
            Business Intelligence
          </button>
        </div>
      </div>

      {activeTab === "reviews" ? (
        /* ================= REVIEW TABS CONTENT ================= */
        <div className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Area: Ratings Distribution Graph */}
            <div className="lg:col-span-2 p-6 rounded-3xl border border-stone-900 bg-stone-900/10 flex flex-col justify-between w-full max-w-full overflow-hidden min-w-0">
              <div className="mb-4">
                <h3 className="text-xs font-bold text-stone-300 uppercase tracking-widest">Satisfaction Distribution</h3>
                <p className="text-[10px] text-stone-500 mt-0.5">Rating scores assigned by customers for their dining session.</p>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={ratingDistribution} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#292524" vertical={false} />
                    <XAxis dataKey="rating" stroke="#78716c" fontSize={10} tickLine={false} />
                    <YAxis stroke="#78716c" fontSize={10} tickLine={false} />
                    <Tooltip
                      contentStyle={{ backgroundColor: "#1c1917", borderColor: "#44403c", borderRadius: "12px", fontSize: "11px" }}
                      itemStyle={{ color: "#f59e0b" }}
                    />
                    <Bar dataKey="count" radius={[4, 4, 0, 0]} barSize={25}>
                      {ratingDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Right Area: Best & Needs Improvement Dishes */}
            <div className="space-y-4">
              {/* Best Rated */}
              <div className="p-5 rounded-3xl border border-stone-900 bg-stone-900/10 space-y-3">
                <h3 className="text-xs font-bold text-emerald-400 uppercase tracking-widest flex items-center gap-1">
                  <ThumbsUp className="h-4 w-4" /> Top Rated Dishes
                </h3>
                <div className="space-y-2">
                  {topDishes.map((item) => (
                    <div key={item.id} className="flex justify-between items-center text-xs">
                      <span className="font-semibold text-stone-350">{item.name}</span>
                      <span className="flex items-center gap-0.5 text-amber-500 font-bold bg-stone-950 px-2 py-0.5 rounded border border-stone-850">
                        <Star className="h-3 w-3 fill-amber-500" /> {item.rating}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Needs Improvement */}
              <div className="p-5 rounded-3xl border border-stone-900 bg-stone-900/10 space-y-3">
                <h3 className="text-xs font-bold text-red-400 uppercase tracking-widest flex items-center gap-1">
                  <ThumbsDown className="h-4 w-4" /> Needs Improvement
                </h3>
                <div className="space-y-2">
                  {bottomDishes.map((item) => (
                    <div key={item.id} className="flex justify-between items-center text-xs">
                      <span className="font-semibold text-stone-350">{item.name}</span>
                      <span className="flex items-center gap-0.5 text-stone-500 font-bold bg-stone-950 px-2 py-0.5 rounded border border-stone-900">
                        <Star className="h-3 w-3 fill-stone-600 text-stone-600" /> {item.rating}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Customer Reviews Logs */}
          <div className="p-6 rounded-3xl border border-stone-900 bg-stone-900/10 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-850 pb-4">
              <h3 className="text-xs font-bold text-stone-300 uppercase tracking-widest flex items-center gap-1.5">
                <MessageSquare className="h-4.5 w-4.5 text-orange-400" /> Customer Review Log
              </h3>

              {/* Filters & Search */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
                <div className="relative w-full sm:w-auto">
                  <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-stone-500" />
                  <input
                    type="text"
                    placeholder="Search table or comments..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full rounded-xl border border-stone-850 bg-stone-950 pl-9 pr-4 py-2.5 text-xs text-stone-200 placeholder-stone-600 focus:outline-none focus:border-orange-500/50"
                  />
                </div>

                <select
                  value={selectedStarFilter}
                  onChange={(e) => setSelectedStarFilter(e.target.value)}
                  className="w-full sm:w-auto rounded-xl border border-stone-850 bg-stone-950 px-3 py-2.5 text-xs text-stone-350 focus:outline-none"
                >
                  <option value="all">All Ratings</option>
                  <option value="positive">Positive (4-5★)</option>
                  <option value="neutral">Neutral (3★)</option>
                  <option value="critical">Critical (1-2★)</option>
                  <option value="5">Exactly 5★</option>
                  <option value="4">Exactly 4★</option>
                </select>
              </div>
            </div>

            {/* List */}
            <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
              {filteredFeedback.length === 0 ? (
                <div className="py-12 text-center text-stone-600 text-xs italic">
                  No matching customer comments found.
                </div>
              ) : (
                filteredFeedback.slice().reverse().map((f) => (
                  <div
                    key={f.id}
                    onClick={() => setSelectedReviewDetail(f)}
                    className="p-4 rounded-2xl bg-stone-950 border border-stone-900 flex flex-col sm:flex-row gap-4 justify-between hover:border-orange-500/20 cursor-pointer transition-all active:scale-[0.99]"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black text-stone-200">Table {f.tableNumber}</span>
                        <span className="text-[10px] text-stone-500">
                          {new Date(f.createdAt).toLocaleDateString()} at {new Date(f.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </div>
                      {f.comments ? (
                        <p className="text-xs text-stone-400 italic leading-relaxed">
                          "{f.comments}"
                        </p>
                      ) : (
                        <p className="text-xs text-stone-600 italic">No text comments left.</p>
                      )}
                      {f.dishRatings && Object.keys(f.dishRatings).length > 0 && (
                        <span className="inline-block text-[9px] font-bold text-amber-500 hover:underline pt-1">
                          View item-by-item breakdown ({Object.keys(f.dishRatings).length} items) →
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 self-start sm:self-center">
                      <div className="flex gap-0.5 text-amber-500 bg-stone-900 px-2 py-1 rounded-xl border border-stone-850">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`h-3 w-3 ${
                              i < f.overallRating ? "fill-amber-500 text-amber-500" : "text-stone-700"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      ) : (
        /* ================= BUSINESS INTEL TAB CONTENT ================= */
        <div className="space-y-8">
          {/* Day selection row */}
          <div className="p-5 rounded-3xl border border-stone-900 bg-stone-900/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <Calendar className="h-5 w-5 text-orange-500" />
              <div>
                <h3 className="text-xs font-bold text-stone-300 uppercase tracking-widest">Day-Wise Dashboard</h3>
                <p className="text-[10px] text-stone-500 mt-0.5">Analyze financial and product performance daily.</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-stone-500 font-bold uppercase tracking-wider">Select Date:</span>
              <select
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="rounded-xl border border-stone-850 bg-stone-950 px-3 py-2 text-xs text-stone-200 font-bold focus:outline-none"
              >
                {datesList.map((d) => (
                  <option key={d} value={d}>
                    {formatDateString(d)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Day metrics cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Revenue */}
            <div className="p-5 rounded-3xl border border-stone-900 bg-stone-900/30">
              <div className="flex items-center justify-between text-stone-500">
                <span className="text-[10px] font-bold uppercase tracking-wider">Day Revenue</span>
                <DollarSign className="h-4 w-4 text-stone-600" />
              </div>
              <p className="mt-2 text-2xl font-black text-white">₹{dailyStats.revenue}</p>
              <span className="text-[9px] text-stone-600 font-semibold block mt-0.5">Total billing for the day</span>
            </div>

            {/* Orders */}
            <div className="p-5 rounded-3xl border border-stone-900 bg-stone-900/30">
              <div className="flex items-center justify-between text-stone-500">
                <span className="text-[10px] font-bold uppercase tracking-wider">Orders logged</span>
                <ShoppingBag className="h-4 w-4 text-stone-600" />
              </div>
              <p className="mt-2 text-2xl font-black text-white">{dailyStats.count}</p>
              <span className="text-[9px] text-stone-600 font-semibold block mt-0.5">Orders received & dispatched</span>
            </div>

            {/* AOV */}
            <div className="p-5 rounded-3xl border border-stone-900 bg-stone-900/30">
              <div className="flex items-center justify-between text-stone-500">
                <span className="text-[10px] font-bold uppercase tracking-wider">Avg Order Value</span>
                <TrendingUp className="h-4 w-4 text-stone-600" />
              </div>
              <p className="mt-2 text-2xl font-black text-white">₹{dailyStats.aov}</p>
              <span className="text-[9px] text-stone-600 font-semibold block mt-0.5">Average ticket size</span>
            </div>

            {/* Items count */}
            <div className="p-5 rounded-3xl border border-stone-900 bg-stone-900/30">
              <div className="flex items-center justify-between text-stone-500">
                <span className="text-[10px] font-bold uppercase tracking-wider">Total Items Sold</span>
                <Layers className="h-4 w-4 text-stone-600" />
              </div>
              <p className="mt-2 text-2xl font-black text-white">{dailyStats.itemsSold}</p>
              <span className="text-[9px] text-stone-600 font-semibold block mt-0.5">Individual dishes sold</span>
            </div>
          </div>

          {/* Extremes (Most / Least sold items) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Most Sold */}
            <div className="p-6 rounded-3xl border border-stone-900 bg-stone-900/10 flex items-start gap-4">
              <div className="h-16 w-16 shrink-0 rounded-2xl overflow-hidden bg-stone-950 border border-stone-850">
                {dailyStats.mostSold ? (
                  <img src={dailyStats.mostSold.image} alt={dailyStats.mostSold.name} className="h-full w-full object-cover" />
                ) : (
                  <div className="h-full w-full flex items-center justify-center text-stone-700 font-bold">N/A</div>
                )}
              </div>
              <div className="space-y-1">
                <span className="text-[9px] font-extrabold uppercase tracking-widest text-emerald-400 bg-emerald-500/5 px-2.5 py-0.5 rounded border border-emerald-500/10 inline-block">
                  Most Sold Dish
                </span>
                <h4 className="font-bold text-sm text-stone-200 mt-1">
                  {dailyStats.mostSold ? dailyStats.mostSold.name : "No orders today"}
                </h4>
                <p className="text-xs text-stone-500">
                  {dailyStats.mostSold 
                    ? `Volume: ${dailyStats.mostSold.quantity} orders • Category: ${dailyStats.mostSold.category}` 
                    : "No dish volumes logged."}
                </p>
              </div>
            </div>

            {/* Least Sold */}
            <div className="p-6 rounded-3xl border border-stone-900 bg-stone-900/10 flex items-start gap-4">
              <div className="h-16 w-16 shrink-0 rounded-2xl overflow-hidden bg-stone-950 border border-stone-850">
                {dailyStats.leastSold ? (
                  <img src={dailyStats.leastSold.image} alt={dailyStats.leastSold.name} className="h-full w-full object-cover" />
                ) : (
                  <div className="h-full w-full flex items-center justify-center text-stone-700 font-bold">N/A</div>
                )}
              </div>
              <div className="space-y-1">
                <span className="text-[9px] font-extrabold uppercase tracking-widest text-red-400 bg-red-500/5 px-2.5 py-0.5 rounded border border-red-500/10 inline-block">
                  Less Sold Dish
                </span>
                <h4 className="font-bold text-sm text-stone-200 mt-1">
                  {dailyStats.leastSold ? dailyStats.leastSold.name : "All dishes stocked"}
                </h4>
                <p className="text-xs text-stone-500">
                  {dailyStats.leastSold 
                    ? `Volume: ${dailyStats.leastSold.quantity} orders • Price: ₹${dailyStats.leastSold.price}` 
                    : "No performance data logged."}
                </p>
              </div>
            </div>
          </div>

          {/* Historical comparisons & trends */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Revenue Trend chart */}
            <div className="lg:col-span-2 p-6 rounded-3xl border border-stone-900 bg-stone-900/10 w-full max-w-full overflow-hidden min-w-0">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-xs font-bold text-stone-200 uppercase tracking-widest">10-Day Revenue Trend</h3>
                  <p className="text-[10px] text-stone-500 mt-0.5">Plotting daily earnings comparison over past week.</p>
                </div>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={historicalData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                    <defs>
                      <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#f97316" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#292524" vertical={false} />
                    <XAxis dataKey="formattedDate" stroke="#78716c" fontSize={10} tickLine={false} />
                    <YAxis stroke="#78716c" fontSize={10} tickLine={false} />
                    <Tooltip
                      contentStyle={{ backgroundColor: "#1c1917", borderColor: "#44403c", borderRadius: "12px", fontSize: "11px" }}
                      itemStyle={{ color: "#f97316" }}
                    />
                    <Area type="monotone" dataKey="revenue" stroke="#f97316" strokeWidth={2} fillOpacity={1} fill="url(#revenueGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Daily Order Volume bar chart */}
            <div className="p-6 rounded-3xl border border-stone-900 bg-stone-900/10 w-full max-w-full overflow-hidden min-w-0">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-xs font-bold text-stone-200 uppercase tracking-widest">Order Volume</h3>
                  <p className="text-[10px] text-stone-500 mt-0.5">Number of dining tickets served.</p>
                </div>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={historicalData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#292524" vertical={false} />
                    <XAxis dataKey="formattedDate" stroke="#78716c" fontSize={10} tickLine={false} />
                    <YAxis stroke="#78716c" fontSize={10} tickLine={false} />
                    <Tooltip
                      contentStyle={{ backgroundColor: "#1c1917", borderColor: "#44403c", borderRadius: "12px", fontSize: "11px" }}
                      itemStyle={{ color: "#f59e0b" }}
                    />
                    <Bar dataKey="ordersCount" fill="#f59e0b" radius={[4, 4, 0, 0]} barSize={15} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Detailed Historical Multi-Day Table */}
          <div className="w-full max-w-full p-6 rounded-3xl border border-stone-900 bg-stone-900/10 overflow-hidden">
            <h3 className="text-xs font-bold text-stone-300 uppercase tracking-widest border-b border-stone-850 pb-2 mb-4">
              Historical Day-by-Day comparison
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-stone-850 text-stone-500 text-[10px] uppercase font-bold">
                    <th className="pb-3 pr-2">Date</th>
                    <th className="pb-3 pr-2 text-right">Revenue</th>
                    <th className="pb-3 pr-2 text-right">Orders</th>
                    <th className="pb-3 pr-2 text-right">Avg Order (AOV)</th>
                    <th className="pb-3 pr-2 pl-4">Most Sold (Qty)</th>
                    <th className="pb-3">Least Sold (Qty)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-900/60">
                  {historicalData.slice().reverse().map((row) => (
                    <tr
                      key={row.date}
                      onClick={() => setSelectedDate(row.date)}
                      className={`hover:bg-stone-900/40 cursor-pointer transition-colors ${
                        selectedDate === row.date ? "bg-orange-500/[0.03] text-orange-400" : "text-stone-300"
                      }`}
                    >
                      <td className="py-3.5 font-bold">{row.formattedDate}</td>
                      <td className="py-3.5 text-right font-black">₹{row.revenue}</td>
                      <td className="py-3.5 text-right font-semibold">{row.ordersCount}</td>
                      <td className="py-3.5 text-right">₹{row.aov}</td>
                      <td className="py-3.5 pl-4 text-stone-400 font-semibold">{row.mostSoldName}</td>
                      <td className="py-3.5 text-stone-500 italic">{row.leastSoldName}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ================= REVIEW DETAIL OVERLAY MODAL ================= */}
      {selectedReviewDetail && (
        <div className="fixed inset-0 bg-stone-950/80 backdrop-blur-sm flex items-center justify-center z-[100] px-4 py-6 overflow-y-auto">
          <div className="bg-stone-900 border border-stone-800 rounded-3xl max-w-lg w-full p-4 sm:p-6 space-y-4 sm:space-y-6 relative shadow-2xl animate-in fade-in-50 zoom-in-95 duration-200 my-auto">
            <button
              onClick={() => setSelectedReviewDetail(null)}
              className="absolute right-4 top-4 p-1.5 text-stone-500 hover:text-stone-300 hover:bg-stone-850 rounded-xl transition-all"
            >
              <X className="h-4.5 w-4.5" />
            </button>

            <div className="pr-6">
              <span className="text-[9px] font-extrabold uppercase tracking-widest text-orange-500">Feedback Inspector</span>
              <h3 className="text-sm sm:text-base font-black text-white mt-1">Table {selectedReviewDetail.tableNumber} Dining Experience</h3>
              <p className="text-[9px] sm:text-[10px] text-stone-500 mt-0.5">
                Submitted on {new Date(selectedReviewDetail.createdAt).toLocaleDateString()} at{" "}
                {new Date(selectedReviewDetail.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </p>
            </div>

            {/* Overall stars */}
            <div className="bg-stone-950 p-3 sm:p-4 rounded-2xl border border-stone-850 flex flex-col min-[380px]:flex-row items-start min-[380px]:items-center justify-between gap-2">
              <span className="text-xs font-bold text-stone-400">Overall Satisfaction Score:</span>
              <div className="flex gap-0.5 text-amber-500 bg-stone-900 px-2.5 py-1 rounded-xl border border-stone-800">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4.5 w-4.5 ${
                      i < selectedReviewDetail.overallRating ? "fill-amber-500 text-amber-500" : "text-stone-700"
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Review Comment text */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">Diner Remarks:</span>
              <div className="p-3 sm:p-4 rounded-2xl bg-stone-950 border border-stone-900 text-xs text-stone-300 italic leading-relaxed break-words">
                {selectedReviewDetail.comments ? `"${selectedReviewDetail.comments}"` : "No text remarks submitted by diner."}
              </div>
            </div>

            {/* Dish Rating breakdowns */}
            {selectedReviewDetail.dishRatings && Object.keys(selectedReviewDetail.dishRatings).length > 0 && (
              <div className="space-y-2">
                <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider block">Dish-by-Dish Rating:</span>
                <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                  {Object.keys(selectedReviewDetail.dishRatings).map((dishId) => {
                    const score = selectedReviewDetail.dishRatings[dishId];
                    const matchedMenu = menu.find((m) => m.id === dishId);
                    return (
                      <div key={dishId} className="flex justify-between items-center bg-stone-950/60 p-2.5 rounded-xl border border-stone-900 text-xs gap-3">
                        <span className="font-semibold text-stone-300 truncate">{matchedMenu?.name || "Specialty Dish"}</span>
                        <span className="flex items-center gap-0.5 text-amber-500 font-bold bg-stone-950 px-2 py-0.5 rounded border border-stone-850 shrink-0">
                          <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" /> {score}★
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <button
              onClick={() => setSelectedReviewDetail(null)}
              className="w-full rounded-2xl bg-stone-950 border border-stone-850 hover:bg-stone-800 text-stone-300 font-bold text-xs py-3 sm:py-3.5 transition-all"
            >
              Close Inspector
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
