"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, Flame, Utensils, CheckCircle, ChevronRight, AlertCircle, ShoppingBag, Grid3X3, ArrowLeft, HeartHandshake, Bell } from "lucide-react";
import Link from "next/link";
import { Order } from "@/lib/db";

export default function OrderTrackingPage() {
  const router = useRouter();
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [isReminderLoading, setIsReminderLoading] = useState(false);
  const [reminderCooldown, setReminderCooldown] = useState(0);
  const [reminderMessage, setReminderMessage] = useState<string | null>(null);

  useEffect(() => {
    if (reminderCooldown <= 0) return;
    const timer = setTimeout(() => {
      setReminderCooldown(reminderCooldown - 1);
    }, 1000);
    return () => clearTimeout(timer);
  }, [reminderCooldown]);

  const handleSendReminder = async () => {
    if (!order || reminderCooldown > 0) return;

    setIsReminderLoading(true);
    try {
      const itemsList = order.items.map((i) => `${i.quantity}x ${i.name}`).join(", ");
      const res = await fetch("/api/alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tableNumber: order.tableNumber,
          requestType: "reminder",
          orderId: order.id,
          notes: `${order.orderType === "takeaway" ? "Takeaway order" : "Table " + order.tableNumber} is waiting: ${itemsList}`,
        }),
      });

      if (res.ok) {
        setReminderCooldown(60); // 1-minute cooldown
        setReminderMessage("Staff has been notified! Ramesh Kumar is checking on your food.");
        setTimeout(() => setReminderMessage(null), 5000);
      } else {
        const data = await res.json();
        alert(data.error || "Failed to notify staff.");
      }
    } catch (err) {
      console.error("Failed to send reminder:", err);
    } finally {
      setIsReminderLoading(false);
    }
  };

  const handleCancelItem = async (itemId: string, itemName: string, itemStatus: string) => {
    if (!order) return;
    const confirmMsg = itemStatus === "preparing" 
      ? `This item "${itemName}" is already preparing. Request cancellation from the waiter?`
      : `Are you sure you want to cancel "${itemName}"?`;
      
    if (!confirm(confirmMsg)) return;

    try {
      const res = await fetch(`/api/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "cancel_item",
          itemId
        })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.cancelledDirectly) {
          setReminderMessage(`"${itemName}" has been cancelled directly.`);
        } else {
          setReminderMessage(`Cancellation request for "${itemName}" sent to waiter!`);
        }
        setTimeout(() => setReminderMessage(null), 5000);
        
        // Refresh Order details
        const updatedRes = await fetch("/api/orders");
        if (updatedRes.ok) {
          const orders = await updatedRes.json();
          const match = orders.find((o: any) => o.id === order.id);
          if (match) {
            setOrder(match);
          }
        }
      } else {
        const err = await res.json();
        alert(err.error || "Failed to request cancellation.");
      }
    } catch (err) {
      console.error("Cancel item failed:", err);
    }
  };

  useEffect(() => {
    const savedOrderId = localStorage.getItem("dhaba_current_order_id");
    if (!savedOrderId) {
      setLoading(false);
      return;
    }
    setActiveOrderId(savedOrderId);

    const fetchOrderStatus = async () => {
      try {
        const res = await fetch("/api/orders");
        if (res.ok) {
          const orders: Order[] = await res.json();
          const match = orders.find((o) => o.id === savedOrderId);
          if (match) {
            setOrder(match);
          }
        }
      } catch (err) {
        console.error("Error polling order status:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrderStatus();
    // Poll order status every 4 seconds
    const interval = setInterval(fetchOrderStatus, 4000);
    return () => clearInterval(interval);
  }, []);

  const getStatusStepIndex = (status: Order["status"]) => {
    switch (status) {
      case "received":
        return 0;
      case "preparing":
        return 1;
      case "ready":
        return 2;
      case "served":
        return 3;
      default:
        return 0;
    }
  };

  const getEstimatedMinutes = (status: Order["status"]) => {
    switch (status) {
      case "received":
        return "12-15 mins";
      case "preparing":
        return "8-10 mins";
      case "ready":
        return "1-2 mins";
      case "served":
        return "Delivered!";
      default:
        return "15 mins";
    }
  };

  const steps = [
    {
      title: "Order Received",
      desc: "Kitchen staff is review details and assigning chef.",
      icon: <CheckCircle className="h-5 w-5" />,
    },
    {
      title: "Preparing",
      desc: "Food is cooking on coal dum ovens and tandoor.",
      icon: <Flame className="h-5 w-5" />,
    },
    {
      title: "Ready",
      desc: order?.orderType === "takeaway" ? "Your takeaway order is packed and ready for pickup!" : "Fresh food plated and ready at kitchen counter.",
      icon: <Utensils className="h-5 w-5" />,
    },
    {
      title: order?.orderType === "takeaway" ? "Picked Up" : "Served",
      desc: order?.orderType === "takeaway" ? "Order handed over to you. Enjoy your feast!" : "Served hot at your table. Enjoy your feast!",
      icon: <HeartHandshake className="h-5 w-5" />,
    },
  ];

  if (loading) {
    return (
      <div className="flex h-[70vh] flex-col items-center justify-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-orange-500 border-t-transparent" />
        <span className="text-xs text-stone-500 font-bold uppercase tracking-wider">Syncing with Kitchen Queue...</span>
      </div>
    );
  }

  if (!activeOrderId || !order) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-stone-900 border border-stone-850 text-stone-600">
          <AlertCircle className="h-7 w-7" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-stone-200">No Active Order Found</h2>
          <p className="mt-2 text-stone-500 text-xs leading-relaxed max-w-xs mx-auto">
            You don't have any ongoing orders currently being prepared for this table.
          </p>
        </div>
        <Link
          href="/menu"
          className="rounded-2xl bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-bold text-xs py-3 px-6 shadow-md transition-all flex items-center gap-1 mt-2"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Browse Menu Card</span>
        </Link>
      </div>
    );
  }

  const currentStep = getStatusStepIndex(order.status);
  const isServed = order.status === "served";

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:px-8 pb-24">
      {/* Table Welcome Banner */}
      <div className="flex items-center justify-between mb-8 pb-4 border-b border-stone-900/60">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-orange-500">Live Status Tracker</span>
          <h1 className="text-2xl font-extrabold text-white mt-1">Order Tracking</h1>
          <p className="text-xs text-stone-500 mt-0.5">
            ID: {order.id} • {order.orderType === "takeaway" ? "Takeaway Order" : `Table ${order.tableNumber}`}
          </p>
        </div>

        {/* Action switch back to Menu if they want to add more items */}
        <Link
          href="/menu"
          className="flex items-center gap-1 text-xs font-semibold bg-stone-900 border border-stone-850 text-stone-300 rounded-xl px-4 py-2 hover:border-orange-500/20 hover:text-orange-400 transition-colors"
        >
          <ShoppingBag className="h-3.5 w-3.5" />
          <span>Add More Food</span>
        </Link>
      </div>

      {/* Progress Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        <div className="p-4 rounded-2xl border border-stone-850 bg-stone-900/40 flex items-center gap-3">
          <div className="h-10 w-10 shrink-0 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-500">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[10px] text-stone-500 font-bold block uppercase tracking-wider">Estimated Wait</span>
            <span className="text-sm font-extrabold text-stone-200">{getEstimatedMinutes(order.status)}</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl border border-stone-850 bg-stone-900/40 flex items-center gap-3">
          <div className="h-10 w-10 shrink-0 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-500">
            <Grid3X3 className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[10px] text-stone-500 font-bold block uppercase tracking-wider">Order Items</span>
            <span className="text-sm font-extrabold text-stone-200">
              {order.items.reduce((sum, i) => sum + i.quantity, 0)} Items Placed
            </span>
          </div>
        </div>
      </div>

      {/* Interactive Timeline */}
      <div className="p-6 rounded-3xl border border-stone-850 bg-stone-900/40 shadow-xl mb-8 relative">
        <div className="absolute top-0 right-0 h-32 w-32 rounded-full bg-orange-500/[0.01] blur-3xl pointer-events-none" />
        
        <h3 className="text-xs font-bold text-stone-400 uppercase tracking-widest mb-6">Kitchen Stages</h3>

        <div className="relative pl-8 border-l border-stone-800 space-y-8">
          {steps.map((step, idx) => {
            const isCompleted = idx < currentStep;
            const isActive = idx === currentStep;
            const isPending = idx > currentStep;

            return (
              <div key={idx} className="relative">
                {/* Pin Circle Indicator */}
                <div
                  className={`absolute -left-[45px] top-0 flex h-8 w-8 items-center justify-center rounded-full border-2 transition-all duration-500 ${
                    isCompleted
                      ? "bg-orange-500 border-orange-500 text-white"
                      : isActive
                      ? "bg-stone-900 border-orange-500 text-orange-400 shadow-md shadow-orange-500/10 scale-105 animate-pulse"
                      : "bg-stone-950 border-stone-800 text-stone-650"
                  }`}
                >
                  {step.icon}
                </div>

                {/* Content */}
                <div>
                  <h4
                    className={`text-sm font-bold ${
                      isCompleted ? "text-stone-400 line-through" : isActive ? "text-orange-400" : "text-stone-600"
                    }`}
                  >
                    {step.title}
                  </h4>
                  <p
                    className={`mt-1 text-xs leading-relaxed ${
                      isCompleted || isActive ? "text-stone-500" : "text-stone-700"
                    }`}
                  >
                    {step.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Items in Current Order */}
      <div className="p-6 rounded-3xl border border-stone-850 bg-stone-900/10 space-y-4 mb-8">
        <h3 className="text-xs font-bold text-stone-300 uppercase tracking-widest border-b border-stone-850/40 pb-2">
          Cooking Details
        </h3>
        <div className="space-y-1 text-xs">
          {order.items.map((item) => {
            const isVeg = item.isVeg;
            const isCancelled = item.status === "cancelled";
            const canCancel = item.status === "received" || item.status === "preparing";

            const getStatusBadge = (status: typeof item.status) => {
              switch (status) {
                case "received":
                  return (
                    <span className="text-[9px] bg-stone-950 border border-stone-900 text-stone-550 font-semibold px-2 py-0.5 rounded-md flex items-center gap-1">
                      <span className="h-1 w-1 rounded-full bg-stone-500" />
                      <span>Waiting</span>
                    </span>
                  );
                case "preparing":
                  return (
                    <span className="text-[9px] bg-orange-500/10 border border-orange-500/20 text-orange-400 font-bold px-2 py-0.5 rounded-md flex items-center gap-1 animate-pulse">
                      <span className="h-1 w-1 rounded-full bg-orange-500" />
                      <span>Cooking</span>
                    </span>
                  );
                case "ready":
                  return (
                    <span className="text-[9px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold px-2 py-0.5 rounded-md flex items-center gap-1">
                      <span className="h-1 w-1 rounded-full bg-emerald-400 animate-ping" />
                      <span>Ready</span>
                    </span>
                  );
                case "served":
                  return (
                    <span className="text-[9px] bg-stone-905/30 border border-stone-900 text-stone-500 font-semibold px-2 py-0.5 rounded-md">
                      Served ✓
                    </span>
                  );
                case "cancel_requested":
                  return (
                    <span className="text-[9px] bg-red-500/10 border border-red-500/20 text-red-400 font-bold px-2 py-0.5 rounded-md flex items-center gap-1 animate-pulse">
                      <span className="h-1 w-1 rounded-full bg-red-500" />
                      <span>Cancel Pending</span>
                    </span>
                  );
                case "cancelled":
                  return (
                    <span className="text-[9px] bg-stone-950 border border-stone-900 text-stone-600 font-semibold px-2 py-0.5 rounded-md">
                      Cancelled
                    </span>
                  );
                default:
                  return null;
              }
            };

            return (
              <div
                key={item.id}
                className={`flex justify-between items-center py-2.5 border-b border-stone-850/30 last:border-none ${
                  isCancelled ? "opacity-45" : ""
                }`}
              >
                <div className="flex flex-col gap-0.5">
                  <span className="flex items-center gap-1.5">
                    <span
                      className={`h-2.5 w-2.5 rounded-full border text-[5px] font-extrabold flex items-center justify-center ${
                        isVeg ? "border-emerald-500 text-emerald-500" : "border-red-500 text-red-500"
                      }`}
                    >
                      ●
                    </span>
                    <span className={`text-stone-300 font-medium ${isCancelled ? "line-through text-stone-650" : ""}`}>
                      {item.name}
                    </span>
                    <span className="text-stone-600 font-bold">x{item.quantity}</span>
                  </span>
                  {!isCancelled && (
                    <span className="text-[10px] text-stone-500 font-bold pl-4">₹{item.price * item.quantity}</span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {getStatusBadge(item.status)}
                  {canCancel && (
                    <button
                      onClick={() => handleCancelItem(item.id, item.name, item.status)}
                      className="text-[9px] font-bold text-red-400/80 hover:text-red-400 bg-red-950/10 hover:bg-red-950/20 border border-red-900/10 hover:border-red-500/20 rounded-md px-2 py-0.5 transition-all"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            );
          })}
          {order.notes && (
            <div className="mt-3 p-3 rounded-xl bg-stone-950/60 border border-stone-850/40 text-[10px] text-stone-500 italic">
              <span className="font-bold text-stone-400 not-italic block mb-0.5">Kitchen Note:</span>
              "{order.notes}"
            </div>
          )}
        </div>
      </div>

      {/* Served State Banner / Action Done Dining */}
      {isServed ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-3xl border border-emerald-500/20 bg-gradient-to-r from-stone-900 via-emerald-950/10 to-stone-950 p-6 text-center space-y-4 shadow-xl"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400 mx-auto">
            <CheckCircle className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-stone-200">Your Meal has been Served!</h2>
            <p className="text-xs text-stone-500 mt-1 leading-relaxed max-w-sm mx-auto">
              We hope you enjoy the food. Once you are finished dining, click below to see the bill and provide your valuable feedback.
            </p>
          </div>
          <button
            onClick={() => router.push("/bill")}
            className="rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold text-xs py-3 px-8 shadow-lg shadow-emerald-500/10 flex items-center justify-center gap-1.5 mx-auto transition-colors"
          >
            <span>Done Dining & View Bill</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </motion.div>
      ) : (
        <div className="space-y-4">
          {/* Reminder Card */}
          <div className="p-6 rounded-3xl border border-stone-850 bg-stone-900/20 backdrop-blur-md relative overflow-hidden flex flex-col sm:flex-row items-center gap-4 justify-between">
            <div className="absolute top-0 right-0 h-24 w-24 rounded-full bg-amber-500/[0.02] blur-2xl pointer-events-none" />
            <div className="text-center sm:text-left">
              <h4 className="text-sm font-bold text-stone-200 flex items-center gap-1.5 justify-center sm:justify-start">
                <Clock className="h-4 w-4 text-orange-400 animate-pulse" /> Taking too long?
              </h4>
              <p className="text-xs text-stone-500 mt-1 leading-relaxed max-w-xs">
                If your order is taking longer than expected, let us know and we'll alert the staff immediately.
              </p>
            </div>
            <button
              onClick={handleSendReminder}
              disabled={isReminderLoading || reminderCooldown > 0}
              className={`w-full sm:w-auto shrink-0 rounded-2xl font-bold text-xs py-3 px-5 shadow-lg flex items-center justify-center gap-1.5 transition-all ${
                reminderCooldown > 0
                  ? "bg-stone-900 border border-stone-800 text-stone-500 cursor-not-allowed"
                  : "bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white shadow-orange-500/10 active:scale-[0.98]"
              }`}
            >
              {isReminderLoading ? (
                <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : reminderCooldown > 0 ? (
                <span>Reminded! ({reminderCooldown}s)</span>
              ) : (
                <>
                  <Bell className="h-3.5 w-3.5" />
                  <span>Remind Waiter & Kitchen</span>
                </>
              )}
            </button>
          </div>

          {/* Demo Tip */}
          <div className="bg-stone-900/10 rounded-2xl p-4 border border-stone-850 text-center text-xs text-stone-500 leading-relaxed">
            <span className="block font-bold text-stone-400 mb-1">💡 Demo Tip:</span>
            To move this order forward, open the <span className="text-amber-500 font-bold">Staff Portals</span> dropdown in the header, click <span className="font-semibold text-stone-300">Waiter Portal</span>, and accept/dispatch this order in <span className="font-semibold text-stone-300">Live Orders</span>.
          </div>
        </div>
      )}

      {/* Floating Success Toast */}
      <AnimatePresence>
        {reminderMessage && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-20 left-4 right-4 z-50 mx-auto max-w-sm rounded-2xl border border-emerald-500/20 bg-stone-900/95 p-4 shadow-2xl backdrop-blur-md flex items-start gap-3 pointer-events-auto"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
              <CheckCircle className="h-5 w-5" />
            </div>
            <div>
              <h5 className="text-xs font-bold text-stone-200">Reminder Sent!</h5>
              <p className="text-[11px] text-stone-400 mt-0.5 leading-relaxed">
                {reminderMessage}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
