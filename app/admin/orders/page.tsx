"use client";

import { useState, useEffect } from "react";
import { ClipboardList, Clock, Flame, Utensils, CheckCircle2, ChevronRight, AlertCircle, Play, X, User } from "lucide-react";
import { Order } from "@/lib/db";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      const res = await fetch("/api/orders");
      if (res.ok) {
        const data = await res.json();
        setOrders(data || []);
      }
    } catch (err) {
      console.error("Failed to load admin orders:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    // Poll orders every 4 seconds
    const interval = setInterval(fetchOrders, 4000);
    return () => clearInterval(interval);
  }, []);

  const handleUpdateStatus = async (orderId: string, status: Order["status"]) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (res.ok) {
        // Optimistic UI update
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, status, updatedAt: new Date().toISOString() } : o))
        );
      }
    } catch (err) {
      console.error("Failed to update status:", err);
    }
  };

  const getMinutesElapsed = (createdAtISO: string) => {
    const elapsedMs = Date.now() - new Date(createdAtISO).getTime();
    const mins = Math.floor(elapsedMs / 60000);
    if (mins < 1) return "Just now";
    return `${mins}m ago`;
  };

  // Group orders by columns
  const pendingOrders = orders.filter((o) => o.status === "received");
  const preparingOrders = orders.filter((o) => o.status === "preparing");
  const readyOrders = orders.filter((o) => o.status === "ready");
  const servedOrders = orders.filter((o) => o.status === "served");

  if (loading && orders.length === 0) {
    return (
      <div className="flex h-[75vh] flex-col items-center justify-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-orange-500 border-t-transparent" />
        <span className="text-xs text-stone-500 font-bold uppercase tracking-wider">Loading kitchen board...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <span className="text-[10px] font-extrabold uppercase tracking-widest text-orange-500">Kitchen Display Terminal</span>
        <h1 className="text-2xl font-black text-white mt-1">Live Order Dispatch</h1>
        <p className="text-xs text-stone-500 mt-0.5">Control kitchen stages and notify servers for table delivery.</p>
      </div>

      {/* Grid columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-start">
        
        {/* Column 1: Received */}
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-stone-900 pb-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-orange-500 flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-orange-500 animate-ping" />
              1. Received ({pendingOrders.length})
            </span>
          </div>

          <div className="space-y-3">
            {pendingOrders.length === 0 ? (
              <div className="p-4 rounded-2xl border border-dashed border-stone-900 text-center text-[10px] text-stone-600 italic">
                No pending orders
              </div>
            ) : (
              pendingOrders.map((order) => (
                <div key={order.id} className="p-4 rounded-2xl border border-orange-500/20 bg-stone-900/30 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="text-sm font-black text-white">Table {order.tableNumber}</h4>
                      <span className="text-[9px] text-stone-550 block font-bold mt-0.5">ID: {order.id}</span>
                    </div>
                    <span className="flex items-center gap-1 text-[9px] text-stone-500 font-semibold bg-stone-950 px-2 py-0.5 rounded-md border border-stone-850">
                      <Clock className="h-3 w-3" /> {getMinutesElapsed(order.createdAt)}
                    </span>
                  </div>

                  <div className="space-y-1 text-xs border-y border-stone-850/40 py-2">
                    {order.items.map((i, idx) => (
                      <p key={idx} className="text-stone-300">
                        {i.quantity}x <span className="font-semibold">{i.name}</span>
                      </p>
                    ))}
                    {order.notes && (
                      <p className="text-[9px] text-stone-500 italic bg-stone-950 p-1.5 rounded mt-2 border border-stone-850/50">
                        "{order.notes}"
                      </p>
                    )}
                  </div>

                  <div className="flex justify-between items-center gap-2">
                    <span className="text-xs font-black text-orange-400">₹{order.grandTotal}</span>
                    <button
                      onClick={() => handleUpdateStatus(order.id, "preparing")}
                      className="rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-[10px] px-3.5 py-1.5 flex items-center gap-1 transition-all"
                    >
                      <Play className="h-3 w-3 fill-white" /> Accept Order
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Column 2: Preparing */}
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-stone-900 pb-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-amber-500 flex items-center gap-1.5">
              <Flame className="h-4 w-4 animate-pulse text-amber-500" />
              2. Preparing ({preparingOrders.length})
            </span>
          </div>

          <div className="space-y-3">
            {preparingOrders.length === 0 ? (
              <div className="p-4 rounded-2xl border border-dashed border-stone-900 text-center text-[10px] text-stone-600 italic">
                No cooking in progress
              </div>
            ) : (
              preparingOrders.map((order) => (
                <div key={order.id} className="p-4 rounded-2xl border border-stone-850 bg-stone-900/10 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="text-sm font-black text-white">Table {order.tableNumber}</h4>
                      <span className="text-[9px] text-stone-550 block font-bold mt-0.5">ID: {order.id}</span>
                    </div>
                    <span className="flex items-center gap-1 text-[9px] text-stone-500 font-semibold bg-stone-950 px-2 py-0.5 rounded-md border border-stone-850">
                      <Clock className="h-3 w-3" /> {getMinutesElapsed(order.createdAt)}
                    </span>
                  </div>

                  <div className="space-y-1 text-xs border-y border-stone-850/40 py-2">
                    {order.items.map((i, idx) => (
                      <p key={idx} className="text-stone-300">
                        {i.quantity}x <span className="font-semibold">{i.name}</span>
                      </p>
                    ))}
                    {order.notes && (
                      <p className="text-[9px] text-stone-500 italic bg-stone-950 p-1.5 rounded mt-2 border border-stone-850/50">
                        "{order.notes}"
                      </p>
                    )}
                  </div>

                  <div className="flex justify-between items-center gap-2">
                    <span className="text-xs font-black text-orange-400">₹{order.grandTotal}</span>
                    <button
                      onClick={() => handleUpdateStatus(order.id, "ready")}
                      className="rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-[10px] px-3.5 py-1.5 flex items-center gap-1 transition-all"
                    >
                      <Utensils className="h-3 w-3" /> Mark Ready
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Column 3: Ready */}
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-stone-900 pb-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              3. Ready ({readyOrders.length})
            </span>
          </div>

          <div className="space-y-3">
            {readyOrders.length === 0 ? (
              <div className="p-4 rounded-2xl border border-dashed border-stone-900 text-center text-[10px] text-stone-600 italic">
                No orders ready for pickup
              </div>
            ) : (
              readyOrders.map((order) => (
                <div key={order.id} className="p-4 rounded-2xl border border-emerald-500/25 bg-stone-900/10 space-y-3 shadow-md shadow-emerald-500/[0.02]">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="text-sm font-black text-white">Table {order.tableNumber}</h4>
                      <span className="text-[9px] text-stone-550 block font-bold mt-0.5">ID: {order.id}</span>
                    </div>
                    <span className="flex items-center gap-1 text-[9px] text-stone-500 font-semibold bg-stone-950 px-2 py-0.5 rounded-md border border-stone-850">
                      <Clock className="h-3 w-3" /> {getMinutesElapsed(order.createdAt)}
                    </span>
                  </div>

                  <div className="space-y-1 text-xs border-y border-stone-850/40 py-2">
                    {order.items.map((i, idx) => (
                      <p key={idx} className="text-stone-300">
                        {i.quantity}x <span className="font-semibold">{i.name}</span>
                      </p>
                    ))}
                    {order.notes && (
                      <p className="text-[9px] text-stone-500 italic bg-stone-950 p-1.5 rounded mt-2 border border-stone-850/50">
                        "{order.notes}"
                      </p>
                    )}
                  </div>

                  <div className="flex justify-between items-center gap-2">
                    <span className="text-xs font-black text-orange-400">₹{order.grandTotal}</span>
                    <button
                      onClick={() => handleUpdateStatus(order.id, "served")}
                      className="rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] px-3.5 py-1.5 flex items-center gap-1 transition-all animate-pulse"
                    >
                      <CheckCircle2 className="h-3 w-3" /> Mark Served
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Column 4: Served */}
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-stone-900 pb-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-stone-600" />
              4. Served ({servedOrders.length})
            </span>
          </div>

          <div className="space-y-3">
            {servedOrders.length === 0 ? (
              <div className="p-4 rounded-2xl border border-dashed border-stone-900 text-center text-[10px] text-stone-600 italic">
                No orders served yet
              </div>
            ) : (
              servedOrders.slice(-5).reverse().map((order) => (
                <div key={order.id} className="p-4 rounded-2xl border border-stone-950 bg-stone-900/10 opacity-60 space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-stone-300">Table {order.tableNumber}</h4>
                      <span className="text-[8px] text-stone-600 block mt-0.5">ID: {order.id}</span>
                    </div>
                    <span className="text-[8px] text-stone-600">Served</span>
                  </div>

                  <div className="text-[11px] text-stone-500 space-y-0.5">
                    {order.items.map((i, idx) => (
                      <p key={idx}>
                        {i.quantity}x {i.name}
                      </p>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
