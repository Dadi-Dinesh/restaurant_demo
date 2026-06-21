"use client";

import { useState, useEffect } from "react";
import { ClipboardList, Clock, Flame, Utensils, CheckCircle2, AlertCircle, Play, Search } from "lucide-react";
import { Order } from "@/lib/db";

export default function WaiterTakeawayPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<Order["status"] | "served">("received");

  const fetchOrders = async () => {
    try {
      const res = await fetch("/api/orders");
      if (res.ok) {
        const data = await res.json();
        // Only keep takeaway orders
        const takeawayOrders = (data || []).filter((o: Order) => o.orderType === "takeaway");
        setOrders(takeawayOrders);
      }
    } catch (err) {
      console.error("Failed to load takeaway orders:", err);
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
        const updatedOrder = await res.json();
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? updatedOrder : o))
        );
      }
    } catch (err) {
      console.error("Failed to update status:", err);
    }
  };

  const handleUpdateItemStatus = async (
    orderId: string,
    itemId: string,
    itemStatus: "preparing" | "ready" | "served"
  ) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_item_status",
          itemId,
          itemStatus,
        }),
      });

      if (res.ok) {
        const updatedOrder = await res.json();
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? updatedOrder : o))
        );
      }
    } catch (err) {
      console.error("Failed to update item status:", err);
    }
  };

  const handleApproveCancel = async (orderId: string, itemId: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "approve_cancel",
          itemId,
        }),
      });

      if (res.ok) {
        const updatedOrder = await res.json();
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? updatedOrder : o))
        );
      }
    } catch (err) {
      console.error("Failed to approve cancel:", err);
    }
  };

  const handleRejectCancel = async (orderId: string, itemId: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "reject_cancel",
          itemId,
        }),
      });

      if (res.ok) {
        const updatedOrder = await res.json();
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? updatedOrder : o))
        );
      }
    } catch (err) {
      console.error("Failed to reject cancel:", err);
    }
  };

  const getMinutesElapsed = (createdAtISO: string) => {
    const elapsedMs = Date.now() - new Date(createdAtISO).getTime();
    const mins = Math.floor(elapsedMs / 60000);
    if (mins < 1) return "Just now";
    return `${mins}m ago`;
  };

  // Filter orders by search query
  const filteredOrders = orders.filter((o) => 
    o.id.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  // Group filtered orders by columns
  const pendingOrders = filteredOrders.filter((o) => o.status === "received");
  const preparingOrders = filteredOrders.filter((o) => o.status === "preparing");
  const readyOrders = filteredOrders.filter((o) => o.status === "ready");
  const completedOrders = filteredOrders.filter((o) => o.status === "served");

  const renderOrderItems = (order: Order, showActions: boolean = true) => {
    return (
      <div className="space-y-2.5 border-y border-stone-850/40 py-2.5">
        {order.items.map((i, idx) => {
          let statusColor = "text-stone-400 bg-stone-950";
          let statusText: string = i.status || "Received";

          if (i.status === "received") {
            statusColor = "text-orange-400 bg-orange-950/30 border border-orange-500/10";
            statusText = "Received";
          } else if (i.status === "preparing") {
            statusColor = "text-amber-400 bg-amber-950/30 border border-amber-500/10";
            statusText = "Preparing";
          } else if (i.status === "ready") {
            statusColor = "text-emerald-400 bg-emerald-950/30 border border-emerald-500/10";
            statusText = "Ready";
          } else if (i.status === "served") {
            statusColor = "text-stone-500 bg-stone-950/50 border border-stone-900";
            statusText = "Picked Up";
          } else if (i.status === "cancel_requested") {
            statusColor = "text-rose-400 bg-rose-950/40 border border-rose-500/20 animate-pulse font-extrabold";
            statusText = "Cancel Requested";
          } else if (i.status === "cancelled") {
            statusColor = "text-stone-600 bg-stone-950/40 line-through border border-stone-900";
            statusText = "Cancelled";
          }

          return (
            <div key={i.id || idx} className="flex flex-col gap-1.5 pb-2 last:pb-0 last:border-b-0 border-b border-stone-900/40">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${i.isVeg ? 'bg-green-500' : 'bg-red-500'}`} />
                  <span className={`text-stone-200 text-xs font-semibold truncate ${i.status === 'cancelled' ? 'line-through text-stone-650 text-opacity-50' : ''}`}>
                    {i.quantity}x {i.name}
                  </span>
                </div>
                <span className={`text-[8px] font-extrabold px-1.5 py-0.5 rounded uppercase tracking-wider shrink-0 ${statusColor}`}>
                  {statusText}
                </span>
              </div>

              {showActions && i.status !== "cancelled" && i.status !== "served" && (
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {i.status === "received" && (
                    <button
                      onClick={() => handleUpdateItemStatus(order.id, i.id, "preparing")}
                      className="flex items-center gap-1 bg-orange-600/10 hover:bg-orange-600 text-orange-400 hover:text-white border border-orange-500/20 hover:border-orange-500 px-2 py-0.5 rounded text-[9px] font-extrabold transition-all active:scale-95"
                    >
                      <Play className="h-2.5 w-2.5 fill-current" /> Start Preparing
                    </button>
                  )}
                  {i.status === "preparing" && (
                    <button
                      onClick={() => handleUpdateItemStatus(order.id, i.id, "ready")}
                      className="flex items-center gap-1 bg-amber-600/10 hover:bg-amber-600 text-amber-400 hover:text-white border border-amber-500/20 hover:border-amber-500 px-2 py-0.5 rounded text-[9px] font-extrabold transition-all active:scale-95"
                    >
                      <Flame className="h-2.5 w-2.5" /> Mark Ready
                    </button>
                  )}
                  {i.status === "ready" && (
                    <button
                      onClick={() => handleUpdateItemStatus(order.id, i.id, "served")}
                      className="flex items-center gap-1 bg-emerald-600/10 hover:bg-emerald-600 text-emerald-400 hover:text-white border border-emerald-500/20 hover:border-emerald-500 px-2 py-0.5 rounded text-[9px] font-extrabold transition-all active:scale-95"
                    >
                      <CheckCircle2 className="h-2.5 w-2.5" /> Handover Item
                    </button>
                  )}
                  {i.status === "cancel_requested" && (
                    <div className="flex gap-1.5 w-full bg-rose-950/20 border border-rose-950 p-1.5 rounded-lg items-center mt-0.5">
                      <span className="text-[8px] text-rose-455 font-extrabold uppercase tracking-wide mr-auto animate-pulse">
                        Cancel Alert:
                      </span>
                      <button
                        onClick={() => handleApproveCancel(order.id, i.id)}
                        className="bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-[8px] px-2 py-1 rounded transition-all text-center uppercase tracking-wider active:scale-95"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleRejectCancel(order.id, i.id)}
                        className="bg-stone-850 hover:bg-stone-800 text-stone-300 border border-stone-750 hover:border-stone-700 font-extrabold text-[8px] px-2 py-1 rounded transition-all text-center uppercase tracking-wider active:scale-95"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
        {order.notes && (
          <p className="text-[9px] text-stone-555 italic bg-stone-950 p-1.5 rounded mt-2 border border-stone-850/50">
            &ldquo;{order.notes}&rdquo;
          </p>
        )}
      </div>
    );
  };

  if (loading && orders.length === 0) {
    return (
      <div className="flex h-[75vh] flex-col items-center justify-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-orange-500 border-t-transparent" />
        <span className="text-xs text-stone-500 font-bold uppercase tracking-wider">Loading takeaway board...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-orange-500">takeaway dispatcher terminal</span>
          <h1 className="text-2xl font-black text-white mt-1">Takeaway Portal</h1>
          <p className="text-xs text-stone-500 mt-0.5">Manage packing, self-pickup handovers, and cancellation override approvals.</p>
        </div>

        {/* Search Bar */}
        <div className="relative w-full max-w-xs shrink-0">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-500" />
          <input
            type="text"
            placeholder="Search Order ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-2xl border border-stone-850 bg-stone-900/60 pl-10 pr-4 py-2 text-xs text-stone-100 placeholder-stone-600 focus:border-orange-500/50 focus:outline-none transition-colors"
          />
        </div>
      </div>

      {/* Mobile Tab Selector */}
      <div className="md:hidden bg-stone-900 border border-stone-850 p-1.5 rounded-2xl flex justify-between gap-1 w-full max-w-md mx-auto">
        {(["received", "preparing", "ready", "served"] as const).map((tab) => {
          const count = 
            tab === "received" ? pendingOrders.length :
            tab === "preparing" ? preparingOrders.length :
            tab === "ready" ? readyOrders.length :
            completedOrders.length;
          
          const label = 
            tab === "received" ? "Received" :
            tab === "preparing" ? "Preparing" :
            tab === "ready" ? "Ready" :
            "Completed";
          const isActive = activeTab === tab;

          return (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-grow flex items-center justify-center gap-1.5 py-2 text-center text-[10px] font-bold rounded-xl transition-all ${
                isActive
                  ? "bg-gradient-to-r from-orange-500 to-amber-600 text-white shadow-md"
                  : "text-stone-400 hover:text-stone-200"
              }`}
            >
              <span>{label}</span>
              <span className={`px-1.5 py-0.2 text-[8px] rounded-md font-extrabold border ${
                isActive ? "bg-stone-950/40 border-stone-800 text-stone-200" : "bg-stone-950/20 border-stone-900 text-stone-550"
              }`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Dispatch Columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-start">
        
        {/* Column 1: Received */}
        <div className={`${activeTab === "received" ? "space-y-4" : "hidden md:block space-y-4"}`}>
          <div className="flex items-center justify-between border-b border-stone-900 pb-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-orange-500 flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-orange-500 animate-ping" />
              1. Received ({pendingOrders.length})
            </span>
          </div>

          <div className="space-y-3">
            {pendingOrders.length === 0 ? (
              <div className="p-4 rounded-2xl border border-dashed border-stone-900/60 text-center text-[10px] text-stone-600 italic">
                No pending takeaway orders
              </div>
            ) : (
              pendingOrders.map((order) => {
                const isReminded = order.reminderCount !== undefined && order.reminderCount > 0;
                return (
                  <div
                    key={order.id}
                    className={`p-4 rounded-2xl border space-y-3 shadow-sm transition-all duration-300 ${
                      isReminded
                        ? "border-red-500 bg-red-950/5 shadow-md shadow-red-500/10 animate-pulse"
                        : "border-orange-500/15 bg-stone-900/10"
                    }`}
                  >
                    {isReminded && (
                      <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-2 flex flex-col gap-1">
                        <div className="flex items-center gap-1 text-red-500 font-extrabold text-[9px] uppercase tracking-wider">
                          <AlertCircle className="h-3.5 w-3.5 animate-pulse" />
                          <span>RUSH TAKEAWAY • Reminded {order.reminderCount}x</span>
                        </div>
                        {order.lastRemindedAt && (
                          <span className="text-[8px] text-red-400 font-semibold leading-none">
                            Last reminder: {getMinutesElapsed(order.lastRemindedAt)}
                          </span>
                        )}
                      </div>
                    )}
                    {order.items.some(i => i.status === "cancel_requested") && (
                      <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-2 flex items-center gap-1.5 text-red-500 font-extrabold text-[9px] uppercase tracking-wider animate-pulse">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                        <span>Cancel Requested (Approval Required)</span>
                      </div>
                    )}
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="text-xs font-bold text-stone-300">ID: {order.id.slice(-7)}</h4>
                        <span className="text-[9px] text-stone-550 block font-bold mt-0.5">Takeaway Order</span>
                      </div>
                      <span className="flex items-center gap-1 text-[9px] text-stone-550 font-semibold bg-stone-950 px-2 py-0.5 rounded-md border border-stone-850">
                        <Clock className="h-3 w-3" /> {getMinutesElapsed(order.createdAt)}
                      </span>
                    </div>

                    {renderOrderItems(order)}

                    <div className="flex justify-between items-center gap-2">
                      <span className="text-xs font-black text-orange-400">₹{order.grandTotal}</span>
                      <button
                        onClick={() => handleUpdateStatus(order.id, "preparing")}
                        className="rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-[10px] px-3.5 py-1.5 flex items-center gap-1 transition-all"
                      >
                        <Play className="h-3 w-3 fill-white" /> Start Cooking
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Column 2: Preparing */}
        <div className={`${activeTab === "preparing" ? "space-y-4" : "hidden md:block space-y-4"}`}>
          <div className="flex items-center justify-between border-b border-stone-900 pb-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-amber-500 flex items-center gap-1.5">
              <Flame className="h-4 w-4 animate-pulse text-amber-500" />
              2. Preparing ({preparingOrders.length})
            </span>
          </div>

          <div className="space-y-3">
            {preparingOrders.length === 0 ? (
              <div className="p-4 rounded-2xl border border-dashed border-stone-900/60 text-center text-[10px] text-stone-600 italic">
                No cooking in progress
              </div>
            ) : (
              preparingOrders.map((order) => {
                const isReminded = order.reminderCount !== undefined && order.reminderCount > 0;
                return (
                  <div
                    key={order.id}
                    className={`p-4 rounded-2xl border space-y-3 transition-all duration-300 ${
                      isReminded
                        ? "border-red-500 bg-red-950/5 shadow-md shadow-red-500/10"
                        : "border-stone-850 bg-stone-900/10"
                    }`}
                  >
                    {isReminded && (
                      <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-2 flex flex-col gap-1">
                        <div className="flex items-center gap-1 text-red-500 font-extrabold text-[9px] uppercase tracking-wider">
                          <AlertCircle className="h-3.5 w-3.5 animate-pulse" />
                          <span>RUSH TAKEAWAY • Reminded {order.reminderCount}x</span>
                        </div>
                        {order.lastRemindedAt && (
                          <span className="text-[8px] text-red-400 font-semibold leading-none">
                            Last reminder: {getMinutesElapsed(order.lastRemindedAt)}
                          </span>
                        )}
                      </div>
                    )}
                    {order.items.some(i => i.status === "cancel_requested") && (
                      <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-2 flex items-center gap-1.5 text-red-500 font-extrabold text-[9px] uppercase tracking-wider animate-pulse">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                        <span>Cancel Requested (Approval Required)</span>
                      </div>
                    )}
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="text-xs font-bold text-stone-300">ID: {order.id.slice(-7)}</h4>
                        <span className="text-[9px] text-stone-550 block font-bold mt-0.5">Takeaway Order</span>
                      </div>
                      <span className="flex items-center gap-1 text-[9px] text-stone-550 font-semibold bg-stone-950 px-2 py-0.5 rounded-md border border-stone-850">
                        <Clock className="h-3 w-3" /> {getMinutesElapsed(order.createdAt)}
                      </span>
                    </div>

                    {renderOrderItems(order)}

                    <div className="flex justify-between items-center gap-2">
                      <span className="text-xs font-black text-orange-400">₹{order.grandTotal}</span>
                      <button
                        onClick={() => handleUpdateStatus(order.id, "ready")}
                        className="rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-[10px] px-3.5 py-1.5 flex items-center gap-1 transition-all"
                      >
                        <Utensils className="h-3 w-3" /> Ready for Pickup
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Column 3: Ready for Pickup */}
        <div className={`${activeTab === "ready" ? "space-y-4" : "hidden md:block space-y-4"}`}>
          <div className="flex items-center justify-between border-b border-stone-900 pb-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              <ClipboardList className="h-4 w-4 text-emerald-400" />
              3. Ready ({readyOrders.length})
            </span>
          </div>

          <div className="space-y-3">
            {readyOrders.length === 0 ? (
              <div className="p-4 rounded-2xl border border-dashed border-stone-900/60 text-center text-[10px] text-stone-600 italic">
                No orders ready for pickup
              </div>
            ) : (
              readyOrders.map((order) => {
                const isReminded = order.reminderCount !== undefined && order.reminderCount > 0;
                return (
                  <div
                    key={order.id}
                    className={`p-4 rounded-2xl border space-y-3 shadow-md shadow-emerald-500/[0.02] transition-all duration-300 ${
                      isReminded
                        ? "border-red-500 bg-red-950/5 shadow-md shadow-red-500/10"
                        : "border-emerald-500/25 bg-stone-900/10"
                    }`}
                  >
                    {isReminded && (
                      <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-2 flex flex-col gap-1">
                        <div className="flex items-center gap-1 text-red-500 font-extrabold text-[9px] uppercase tracking-wider">
                          <AlertCircle className="h-3.5 w-3.5 animate-pulse" />
                          <span>RUSH TAKEAWAY • Reminded {order.reminderCount}x</span>
                        </div>
                        {order.lastRemindedAt && (
                          <span className="text-[8px] text-red-400 font-semibold leading-none">
                            Last reminder: {getMinutesElapsed(order.lastRemindedAt)}
                          </span>
                        )}
                      </div>
                    )}
                    {order.items.some(i => i.status === "cancel_requested") && (
                      <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-2 flex items-center gap-1.5 text-red-500 font-extrabold text-[9px] uppercase tracking-wider animate-pulse">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                        <span>Cancel Requested (Approval Required)</span>
                      </div>
                    )}
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="text-xs font-bold text-stone-300">ID: {order.id.slice(-7)}</h4>
                        <span className="text-[9px] text-stone-550 block font-bold mt-0.5">Takeaway Order</span>
                      </div>
                      <span className="flex items-center gap-1 text-[9px] text-stone-550 font-semibold bg-stone-950 px-2 py-0.5 rounded-md border border-stone-850">
                        <Clock className="h-3 w-3" /> {getMinutesElapsed(order.createdAt)}
                      </span>
                    </div>

                    {renderOrderItems(order)}

                    <div className="flex justify-between items-center gap-2">
                      <span className="text-xs font-black text-orange-400">₹{order.grandTotal}</span>
                      <button
                        onClick={() => handleUpdateStatus(order.id, "served")}
                        className="rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] px-3.5 py-1.5 flex items-center gap-1 transition-all animate-pulse"
                      >
                        <CheckCircle2 className="h-3 w-3" /> Complete & Handover
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Column 4: Completed Handovers */}
        <div className={`${activeTab === "served" ? "space-y-4" : "hidden md:block space-y-4"}`}>
          <div className="flex items-center justify-between border-b border-stone-900 pb-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-stone-600" />
              4. Completed ({completedOrders.length})
            </span>
          </div>

          <div className="space-y-3">
            {completedOrders.length === 0 ? (
              <div className="p-4 rounded-2xl border border-dashed border-stone-900/60 text-center text-[10px] text-stone-600 italic">
                No orders completed yet
              </div>
            ) : (
              completedOrders.slice(-5).reverse().map((order) => (
                <div key={order.id} className="p-4 rounded-2xl border border-stone-950 bg-stone-900/10 opacity-60 space-y-2 animate-fadeIn">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-stone-300">ID: {order.id.slice(-7)}</h4>
                      <span className="text-[8px] text-stone-600 block mt-0.5">Takeaway Order</span>
                    </div>
                    <span className="text-[8px] text-stone-600 font-bold">Picked Up</span>
                  </div>

                  {renderOrderItems(order, false)}
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
