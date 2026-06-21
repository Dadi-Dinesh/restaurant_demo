"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Bell,
  Users,
  ClipboardList,
  Grid3X3,
  Coffee,
  CheckCircle,
  HelpCircle,
  AlertTriangle,
  Flame,
  ArrowRight,
  TrendingUp
} from "lucide-react";
import { Table, Order, ServiceAlert } from "@/lib/db";

const INITIAL_ALERTS: ServiceAlert[] = [
  { id: "a1", tableNumber: 3, requestType: "water", notes: "Needs chilled mineral water", time: "2m ago", resolved: false },
  { id: "a2", tableNumber: 6, requestType: "waiter", notes: "Wants to order extra butter naans", time: "5m ago", resolved: false },
  { id: "a3", tableNumber: 9, requestType: "bill", notes: "Paying via UPI qr", time: "8m ago", resolved: false },
  { id: "a4", tableNumber: 11, requestType: "cleanup", notes: "Clean table before serving dessert", time: "12m ago", resolved: false }
];

export default function WaiterDashboardPage() {
  const [tables, setTables] = useState<Table[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [alerts, setAlerts] = useState<ServiceAlert[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      const tablesRes = await fetch("/api/tables");
      const tablesData = await tablesRes.json();
      setTables(tablesData.tables || []);

      const ordersRes = await fetch("/api/orders");
      const ordersData = await ordersRes.json();
      setOrders(ordersData || []);

      const alertsRes = await fetch("/api/alerts");
      if (alertsRes.ok) {
        const alertsData = await alertsRes.json();
        // Merge initial alerts if the db is clean (for demo richness)
        if (alertsData.length === 0) {
          setAlerts(INITIAL_ALERTS);
        } else {
          setAlerts(alertsData || []);
        }
      }
    } catch (err) {
      console.error("Failed to load waiter dashboard stats:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    // Poll every 4 seconds for live status
    const interval = setInterval(fetchStats, 4000);
    return () => clearInterval(interval);
  }, []);

  const handleResolveAlert = async (id: string) => {
    try {
      // Optimistic UI update
      setAlerts(prev => prev.filter(alert => alert.id !== id));

      // Check if it's a seed alert
      if (id.startsWith("a")) {
        return; // local seed resolve doesn't require API hit
      }

      await fetch("/api/alerts", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, resolved: true }),
      });
    } catch (err) {
      console.error("Failed to resolve alert:", err);
    }
  };

  const handleApproveCancel = async (orderId: string, itemId: string, alertId: string) => {
    try {
      setAlerts(prev => prev.filter(alert => alert.id !== alertId));
      await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "approve_cancel", itemId }),
      });
    } catch (err) {
      console.error("Failed to approve cancel:", err);
    }
  };

  const handleRejectCancel = async (orderId: string, itemId: string, alertId: string) => {
    try {
      setAlerts(prev => prev.filter(alert => alert.id !== alertId));
      await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reject_cancel", itemId }),
      });
    } catch (err) {
      console.error("Failed to reject cancel:", err);
    }
  };

  const formatAlertTime = (timeStr: string) => {
    if (!timeStr) return "";
    if (timeStr.includes("ago") || timeStr === "Just now") return timeStr;
    try {
      const elapsedMs = Date.now() - new Date(timeStr).getTime();
      const mins = Math.floor(elapsedMs / 60000);
      if (mins < 1) return "Just now";
      return `${mins}m ago`;
    } catch {
      return timeStr;
    }
  };

  const activeTablesCount = tables.filter(t => t.status === "occupied").length;
  const pendingOrdersCount = orders.filter(o => o.status === "received" || o.status === "preparing" || o.status === "ready").length;
  const waitingCount = tables.length > 0 ? (tables as any).waitingList?.length || 0 : 0; // fallback if needed

  const getAlertIcon = (type: string) => {
    switch (type) {
      case "water":
        return <Coffee className="h-4.5 w-4.5 text-blue-400" />;
      case "bill":
        return <TrendingUp className="h-4.5 w-4.5 text-emerald-400" />;
      case "cleanup":
        return <AlertTriangle className="h-4.5 w-4.5 text-amber-500" />;
      case "reminder":
        return <Bell className="h-4.5 w-4.5 text-red-500 animate-bounce" />;
      default:
        return <HelpCircle className="h-4.5 w-4.5 text-orange-400" />;
    }
  };

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div>
        <span className="text-[10px] font-extrabold uppercase tracking-widest text-orange-500">Staff Control Center</span>
        <h1 className="text-2xl font-black text-white mt-1">Waiter Dashboard</h1>
        <p className="text-xs text-stone-500 mt-0.5">Manage live diner requests, tracking queue, and table seating status.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Metric 1 */}
        <div className="p-5 rounded-3xl border border-stone-900 bg-stone-900/30 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider block">Active Seated</span>
            <p className="mt-1 text-2xl font-black text-white">{activeTablesCount} / 12</p>
            <span className="text-[9px] text-stone-600 font-semibold block mt-0.5">Tables currently dining</span>
          </div>
          <Users className="h-10 w-10 text-stone-800" />
        </div>

        {/* Metric 2 */}
        <div className="p-5 rounded-3xl border border-stone-900 bg-stone-900/30 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider block">Kitchen Queue</span>
            <p className="mt-1 text-2xl font-black text-white">{pendingOrdersCount}</p>
            <span className="text-[9px] text-stone-600 font-semibold block mt-0.5">Orders in prep/ready states</span>
          </div>
          <ClipboardList className="h-10 w-10 text-stone-800" />
        </div>

        {/* Metric 3 */}
        <div className="p-5 rounded-3xl border border-stone-900 bg-stone-900/30 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider block">Assistance Requests</span>
            <p className="mt-1 text-2xl font-black text-red-500">{alerts.length}</p>
            <span className="text-[9px] text-stone-600 font-semibold block mt-0.5">Unresolved table calls</span>
          </div>
          <Bell className="h-10 w-10 text-stone-800 animate-pulse" />
        </div>
      </div>

      {/* Main Grid split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Side: Live service alerts */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-sm font-bold text-stone-300 uppercase tracking-widest flex items-center gap-1.5 border-b border-stone-900 pb-2">
            <Bell className="h-4.5 w-4.5 text-orange-400" /> Diner Assistance Call Board
          </h2>

          <div className="space-y-3">
            {alerts.length === 0 ? (
              <div className="p-8 rounded-3xl border border-stone-900 bg-stone-900/10 text-center text-xs text-stone-600 italic">
                All table assistance requests resolved. Clear workspace!
              </div>
            ) : (
              alerts.map(alert => {
                const isCancelRequest = alert.requestType === "cancel_request";
                return (
                  <div
                    key={alert.id}
                    className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between ${
                      isCancelRequest
                        ? "border-red-500/25 bg-red-950/5 hover:border-red-500/40"
                        : alert.requestType === "reminder"
                        ? "border-red-500/25 bg-red-950/5 hover:border-red-500/40"
                        : "border-stone-850 bg-stone-900/40 hover:border-orange-500/15"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="h-9 w-9 shrink-0 rounded-xl bg-stone-950 border border-stone-850 flex items-center justify-center">
                        {getAlertIcon(alert.requestType)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black text-stone-200">Table {alert.tableNumber}</span>
                          <span className={`text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded border ${
                            isCancelRequest
                              ? "text-red-400 bg-red-500/10 border-red-500/20 animate-pulse"
                              : alert.requestType === "reminder"
                              ? "text-red-400 bg-red-500/10 border-red-500/20 animate-pulse"
                              : "text-orange-400 bg-orange-500/5 border-orange-500/10"
                          }`}>
                            {alert.requestType === "cancel_request" ? "Cancel Requested" : alert.requestType}
                          </span>
                          <span className="text-[9px] text-stone-600">{formatAlertTime(alert.time)}</span>
                        </div>
                        <p className="mt-1 text-xs text-stone-400 font-medium">
                          {alert.notes || "Requested assistance"}
                        </p>
                      </div>
                    </div>

                    {isCancelRequest ? (
                      <div className="flex gap-2 w-full sm:w-auto shrink-0 justify-end mt-2 sm:mt-0">
                        <button
                          onClick={() => handleApproveCancel(alert.orderId!, alert.itemId!, alert.id)}
                          className="rounded-xl bg-red-650 hover:bg-red-600 text-white font-bold text-[10px] px-3.5 py-2 transition-all shadow-md active:scale-95"
                        >
                          Approve Cancel
                        </button>
                        <button
                          onClick={() => handleRejectCancel(alert.orderId!, alert.itemId!, alert.id)}
                          className="rounded-xl bg-stone-950 border border-stone-800 hover:border-stone-750 text-stone-300 font-bold text-[10px] px-3.5 py-2 transition-all active:scale-95"
                        >
                          Reject Request
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleResolveAlert(alert.id)}
                        className="shrink-0 rounded-xl bg-stone-950 border border-stone-850 hover:bg-emerald-600 hover:text-white text-stone-400 font-bold text-[10px] px-3 py-1.5 flex items-center gap-1 transition-all"
                      >
                        <CheckCircle className="h-3 w-3" /> Resolve
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Side: Floor status snapshot */}
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-stone-900 pb-2">
            <h2 className="text-sm font-bold text-stone-300 uppercase tracking-widest flex items-center gap-1.5">
              <Grid3X3 className="h-4.5 w-4.5 text-orange-400" /> Seating Overview
            </h2>
            <Link href="/waiter/tables" className="text-[10px] font-bold text-amber-500 hover:underline flex items-center gap-0.5">
              Seating Board <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="p-5 rounded-3xl border border-stone-900 bg-stone-900/10 space-y-4">
            <div className="grid grid-cols-3 gap-2.5">
              {tables.map(table => {
                const isOccupied = table.status === "occupied";
                return (
                  <Link
                    href="/waiter/tables"
                    key={table.id}
                    className={`p-2.5 rounded-xl border text-center transition-all flex flex-col gap-1 cursor-pointer active:scale-95 ${
                      isOccupied
                        ? "bg-orange-500/5 border-orange-500/20 text-orange-400 hover:bg-orange-500/10"
                        : "bg-stone-950 border-stone-900 text-stone-500 hover:border-stone-800"
                    }`}
                  >
                    <span className="text-[9px] font-extrabold block">T-{table.id}</span>
                    <span className="text-[10px] font-black text-stone-300">
                      {isOccupied ? "Dining" : "Free"}
                    </span>
                  </Link>
                );
              })}
            </div>

            <div className="pt-3 border-t border-stone-900 text-[10px] text-stone-500 space-y-1">
              <div className="flex justify-between">
                <span>Free Tables:</span>
                <span className="text-emerald-400 font-bold">{12 - activeTablesCount}</span>
              </div>
              <div className="flex justify-between">
                <span>Occupied Tables:</span>
                <span className="text-orange-400 font-bold">{activeTablesCount}</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
