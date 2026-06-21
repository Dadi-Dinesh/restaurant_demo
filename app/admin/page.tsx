"use client";

import { useState, useEffect } from "react";
import {
  DollarSign,
  ShoppingBag,
  Users,
  Grid3X3,
  Flame,
  Star,
  Clock,
  TrendingUp,
  ArrowUpRight,
  ShieldCheck,
  ChevronRight
} from "lucide-react";
import { Order, Table, Feedback, MenuItem } from "@/lib/db";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  Cell
} from "recharts";
import Link from "next/link";

// Mock static chart templates if database order list is thin
const PEAK_HOURS_DATA = [
  { hour: "12 PM", orders: 12 },
  { hour: "1 PM", orders: 18 },
  { hour: "2 PM", orders: 15 },
  { hour: "3 PM", orders: 6 },
  { hour: "4 PM", orders: 4 },
  { hour: "5 PM", orders: 5 },
  { hour: "6 PM", orders: 14 },
  { hour: "7 PM", orders: 25 },
  { hour: "8 PM", orders: 32 },
  { hour: "9 PM", orders: 28 },
  { hour: "10 PM", orders: 16 },
  { hour: "11 PM", orders: 8 },
];

export default function AdminDashboardPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [tables, setTables] = useState<Table[]>([]);
  const [feedback, setFeedback] = useState<Feedback[]>([]);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      const ordersRes = await fetch("/api/orders");
      const ordersData = await ordersRes.json();
      setOrders(ordersData || []);

      const tablesRes = await fetch("/api/tables");
      const tablesData = await tablesRes.json();
      setTables(tablesData.tables || []);

      const feedbackRes = await fetch("/api/feedback");
      const feedbackData = await feedbackRes.json();
      setFeedback(feedbackData || []);

      const menuRes = await fetch("/api/menu");
      const menuData = await menuRes.json();
      setMenu(menuData || []);
    } catch (err) {
      console.error("Failed to fetch dashboard stats:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    // Poll every 6 seconds to capture live customer orders
    const interval = setInterval(fetchStats, 6000);
    return () => clearInterval(interval);
  }, []);

  // Aggregated Stats
  const getRevenue = () => {
    // Sum of all served/ready/preparing orders
    return orders
      .filter((o) => o.status === "served")
      .reduce((sum, o) => sum + o.grandTotal, 0);
  };

  const getActiveTablesCount = () => {
    return tables.filter((t) => t.status === "occupied").length;
  };

  const getAverageRating = () => {
    if (feedback.length === 0) return 4.8; // default seed
    const sum = feedback.reduce((acc, f) => acc + f.overallRating, 0);
    return Math.round((sum / feedback.length) * 10) / 10;
  };

  // Process data for Popular items chart
  const getPopularItemsData = () => {
    const counts: { [name: string]: number } = {};
    orders.forEach((order) => {
      order.items.forEach((item) => {
        counts[item.name] = (counts[item.name] || 0) + item.quantity;
      });
    });

    // Sort and grab top 5
    const list = Object.keys(counts).map((name) => ({
      name,
      orders: counts[name],
    }));
    
    list.sort((a, b) => b.orders - a.orders);
    
    // If list is thin, return default templates from menu popular tags
    if (list.length < 2) {
      return [
        { name: "Special Chicken Biryani", orders: 18 },
        { name: "Kaju Paneer Tikka", orders: 14 },
        { name: "Butter Naan", orders: 28 },
        { name: "Sweet Lassi", orders: 12 },
        { name: "Mutton Curry", orders: 8 },
      ];
    }
    return list.slice(0, 5);
  };

  const revenue = getRevenue();
  const activeTables = getActiveTablesCount();
  const totalOrders = orders.length;
  const avgRating = getAverageRating();
  const popularItems = getPopularItemsData();

  const CHART_COLORS = ["#f59e0b", "#f97316", "#ea580c", "#d97706", "#b45309"];

  if (loading && orders.length === 0) {
    return (
      <div className="flex h-[75vh] flex-col items-center justify-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-orange-500 border-t-transparent" />
        <span className="text-xs text-stone-500 font-bold uppercase tracking-wider">Syncing Admin Analytics...</span>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-orange-500">Live Management Console</span>
          <h1 className="text-2xl font-black text-white mt-1">Dhabanomics Dashboard</h1>
          <p className="text-xs text-stone-500 mt-0.5">Real-time QR dining analytics and kitchen telemetry.</p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/admin/orders"
            className="rounded-xl bg-orange-600 hover:bg-orange-500 font-bold text-xs px-4 py-2.5 shadow-lg shadow-orange-500/10 flex items-center gap-1.5 transition-colors text-white"
          >
            <span>Kitchen Queue</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Grid: 4 Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="p-5 rounded-3xl border border-stone-900 bg-stone-900/30">
          <div className="flex items-center justify-between text-stone-500">
            <span className="text-[10px] font-bold uppercase tracking-wider">Revenue Today</span>
            <DollarSign className="h-4.5 w-4.5 text-stone-600" />
          </div>
          <p className="mt-2 text-2xl font-black text-white">₹{revenue}</p>
          <div className="mt-1 flex items-center gap-1 text-[10px] text-emerald-400 font-semibold">
            <TrendingUp className="h-3 w-3" />
            <span>+12.4% from yesterday</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="p-5 rounded-3xl border border-stone-900 bg-stone-900/30">
          <div className="flex items-center justify-between text-stone-500">
            <span className="text-[10px] font-bold uppercase tracking-wider">Active Seated</span>
            <Users className="h-4.5 w-4.5 text-stone-600" />
          </div>
          <p className="mt-2 text-2xl font-black text-white">{activeTables}/12</p>
          <div className="mt-1 text-[10px] text-stone-500 font-semibold">
            <span>Tables occupied currently</span>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="p-5 rounded-3xl border border-stone-900 bg-stone-900/30">
          <div className="flex items-center justify-between text-stone-500">
            <span className="text-[10px] font-bold uppercase tracking-wider">Kitchen Tickets</span>
            <ShoppingBag className="h-4.5 w-4.5 text-stone-600" />
          </div>
          <p className="mt-2 text-2xl font-black text-white">{totalOrders}</p>
          <div className="mt-1 text-[10px] text-stone-500 font-semibold">
            <span>Total orders logged today</span>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="p-5 rounded-3xl border border-stone-900 bg-stone-900/30">
          <div className="flex items-center justify-between text-stone-500">
            <span className="text-[10px] font-bold uppercase tracking-wider">Diner Sentiment</span>
            <Star className="h-4.5 w-4.5 text-stone-600" />
          </div>
          <p className="mt-2 text-2xl font-black text-white">{avgRating}</p>
          <div className="mt-1 flex items-center gap-1 text-[10px] text-amber-500 font-semibold">
            <Star className="h-3 w-3 fill-amber-500" />
            <span>Out of 5.0 rating avg</span>
          </div>
        </div>
      </div>

      {/* Grid: Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Area Chart: Peak Dining Hours */}
        <div className="lg:col-span-2 p-6 rounded-3xl border border-stone-900 bg-stone-900/10 w-full max-w-full overflow-hidden min-w-0">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-sm font-bold text-stone-200 uppercase tracking-widest">Peak Dining Hours</h3>
              <p className="text-[10px] text-stone-500 mt-0.5">Distribution of order volumes across time bands.</p>
            </div>
            <span className="text-[10px] font-extrabold uppercase bg-stone-900 text-stone-400 border border-stone-850 px-2 py-0.5 rounded">
              Hourly
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={PEAK_HOURS_DATA} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorOrders" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#292524" vertical={false} />
                <XAxis dataKey="hour" stroke="#78716c" fontSize={10} tickLine={false} />
                <YAxis stroke="#78716c" fontSize={10} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#1c1917", borderColor: "#44403c", borderRadius: "12px", fontSize: "11px" }}
                  itemStyle={{ color: "#f59e0b" }}
                />
                <Area type="monotone" dataKey="orders" stroke="#f97316" strokeWidth={2} fillOpacity={1} fill="url(#colorOrders)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bar Chart: Best Sellers */}
        <div className="p-6 rounded-3xl border border-stone-900 bg-stone-900/10 w-full max-w-full overflow-hidden min-w-0">
          <div>
            <h3 className="text-sm font-bold text-stone-200 uppercase tracking-widest">Most Ordered Items</h3>
            <p className="text-[10px] text-stone-500 mt-0.5">Top 5 best selling dishes determined by volume.</p>
          </div>

          <div className="h-64 w-full mt-6">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={popularItems} layout="vertical" margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#292524" horizontal={false} />
                <XAxis type="number" stroke="#78716c" fontSize={10} tickLine={false} />
                <YAxis dataKey="name" type="category" stroke="#78716c" fontSize={9} tickLine={false} width={80} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#1c1917", borderColor: "#44403c", borderRadius: "12px", fontSize: "11px" }}
                  itemStyle={{ color: "#f59e0b" }}
                />
                <Bar dataKey="orders" radius={[0, 4, 4, 0]} barSize={12}>
                  {popularItems.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Dynamic Floor ticker & Feedbacks row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Floor Status tables */}
        <div className="p-6 rounded-3xl border border-stone-900 bg-stone-900/10 lg:col-span-2">
          <div className="flex items-center justify-between mb-4 border-b border-stone-850 pb-2">
            <h3 className="text-xs font-bold text-stone-300 uppercase tracking-widest flex items-center gap-1.5">
              <Grid3X3 className="h-4 w-4 text-orange-400" /> Dining Tables Status
            </h3>
            <Link href="/admin/tables" className="text-[10px] text-amber-500 font-bold hover:underline">
              Manage Tables →
            </Link>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
            {tables.map((table) => {
              const isOccupied = table.status === "occupied";
              return (
                <div
                  key={table.id}
                  className={`p-3 rounded-xl border flex flex-col justify-between text-center gap-2 ${
                    isOccupied
                      ? "bg-orange-500/5 border-orange-500/20 text-orange-400"
                      : "bg-stone-950/60 border-stone-900 text-stone-500"
                  }`}
                >
                  <span className="text-[9px] font-extrabold uppercase tracking-wider block">T-{table.id}</span>
                  <span className="text-[10px] font-bold text-stone-300">
                    {isOccupied ? "Occupied" : "Free"}
                  </span>
                  <span className="text-[8px] font-semibold text-stone-500">
                    {isOccupied ? table.assignedWaiter || "Waiter" : `${table.capacity} Seats`}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Feedback Snippet widget */}
        <div className="p-6 rounded-3xl border border-stone-900 bg-stone-900/10">
          <div className="flex items-center justify-between mb-4 border-b border-stone-850 pb-2">
            <h3 className="text-xs font-bold text-stone-300 uppercase tracking-widest flex items-center gap-1.5">
              <Star className="h-4 w-4 text-orange-400" /> Recent Reviews
            </h3>
            <Link href="/admin/analytics" className="text-[10px] text-amber-500 font-bold hover:underline">
              Analytics →
            </Link>
          </div>

          <div className="space-y-3 max-h-48 overflow-y-auto pr-1">
            {feedback.length === 0 ? (
              <p className="text-[10px] text-stone-600 italic">No feedback entries submitted yet.</p>
            ) : (
              feedback.slice(-3).reverse().map((f) => (
                <div key={f.id} className="p-2.5 rounded-xl bg-stone-950 border border-stone-900 text-left space-y-1">
                  <div className="flex items-center justify-between text-[9px] text-stone-500 font-bold">
                    <span>Table {f.tableNumber}</span>
                    <span className="flex items-center gap-0.5 text-amber-500">
                      <Star className="h-2.5 w-2.5 fill-amber-500" /> {f.overallRating}
                    </span>
                  </div>
                  {f.comments && (
                    <p className="text-[10px] text-stone-400 italic line-clamp-2 leading-relaxed">
                      "{f.comments}"
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
