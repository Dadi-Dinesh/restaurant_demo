"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Receipt, FileText, ArrowRight, Printer, AlertCircle, Sparkles, DollarSign } from "lucide-react";
import { Order } from "@/lib/db";
import Link from "next/link";

export default function BillPage() {
  const router = useRouter();
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);
  const [tableNumber, setTableNumber] = useState<string | null>(null);
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedOrderId = localStorage.getItem("dhaba_current_order_id");
    const savedTable = localStorage.getItem("dhaba_table_number");

    if (!savedOrderId || !savedTable) {
      setLoading(false);
      return;
    }

    setActiveOrderId(savedOrderId);
    setTableNumber(savedTable);

    const fetchOrder = async () => {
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
        console.error("Failed to load invoice details:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, []);

  const handlePrint = () => {
    window.print();
  };

  const handleProceedFeedback = () => {
    // Navigate to feedback page
    router.push("/feedback");
  };

  if (loading) {
    return (
      <div className="flex h-[70vh] flex-col items-center justify-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-orange-500 border-t-transparent" />
        <span className="text-xs text-stone-500 font-bold uppercase tracking-wider">Compiling Invoice...</span>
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
          <h2 className="text-xl font-bold text-stone-200">No Billing Info Available</h2>
          <p className="mt-2 text-stone-500 text-xs leading-relaxed max-w-xs mx-auto">
            We couldn't locate any served orders linked to your current dining session.
          </p>
        </div>
        <Link
          href="/menu"
          className="rounded-2xl bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-bold text-xs py-3 px-6 shadow-md transition-all flex items-center gap-1 mt-2"
        >
          <span>Return to Menu</span>
        </Link>
      </div>
    );
  }

  // Calculate discount percentage or value if present
  const originalSubtotal = order.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discountAmount = originalSubtotal - order.subtotal;

  return (
    <div className="mx-auto max-w-xl px-4 py-8 sm:px-6 lg:px-8 print:p-0">
      {/* Table Welcome Banner */}
      <div className="flex items-center justify-between mb-8 pb-4 border-b border-stone-900/60 print:hidden">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-orange-500">Checkout counter</span>
          <h1 className="text-2xl font-extrabold text-white mt-1">Invoice Receipt</h1>
          <p className="text-xs text-stone-500 mt-0.5">
            {order.orderType === "takeaway" ? "Please pay at takeaway pickup counter." : "Please pay at cash counter or waiter."}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/menu"
            className="flex items-center gap-1.5 text-xs font-semibold bg-stone-900 border border-stone-850 text-stone-300 rounded-xl px-4 py-2 hover:border-orange-500/20 hover:text-orange-400 transition-colors"
          >
            <span>Add More Food</span>
          </Link>
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 text-xs font-semibold bg-stone-900 border border-stone-850 text-stone-300 rounded-xl px-4 py-2 hover:border-orange-500/20 hover:text-orange-400 transition-colors"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print Receipt</span>
          </button>
        </div>
      </div>

      {/* Printed Bill Card Wrapper */}
      <div className="rounded-3xl border border-stone-850 bg-stone-900/25 p-6 shadow-2xl print:border-none print:bg-white print:text-black print:shadow-none print:p-0">
        
        {/* Dhaba Header */}
        <div className="text-center pb-6 border-b border-stone-850/40 print:border-black/20">
          <h2 className="text-xl font-black uppercase tracking-tight text-white print:text-black">
            Sree Nookambika
          </h2>
          <p className="text-[11px] font-bold text-orange-500 uppercase tracking-widest mt-0.5 print:text-orange-600">
            Family Dhaba & Restaurant
          </p>
          <p className="text-[9px] text-stone-500 mt-1 print:text-black/60">
            NH Roadside, Smart QR Dining Receipt
          </p>
        </div>

        {/* Invoice Metadata */}
        <div className="grid grid-cols-2 gap-4 py-4 text-[11px] text-stone-400 border-b border-stone-850/40 print:border-black/20 print:text-black/80">
          <div>
            <p><span className="font-bold uppercase tracking-wider text-stone-500 print:text-black/50">Bill ID:</span> {order.id}</p>
            <p className="mt-1"><span className="font-bold uppercase tracking-wider text-stone-500 print:text-black/50">Date:</span> {new Date(order.createdAt).toLocaleDateString()}</p>
            <p className="mt-1"><span className="font-bold uppercase tracking-wider text-stone-500 print:text-black/50">Time:</span> {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
          </div>
          <div className="text-right">
            <p className="font-extrabold text-white text-xs print:text-black">
              {order.orderType === "takeaway" ? "TAKEAWAY ORDER" : `TABLE ${order.tableNumber}`}
            </p>
            <p className="mt-1">
              <span className="font-bold uppercase tracking-wider text-stone-500 print:text-black/50">Type:</span>{" "}
              {order.orderType === "takeaway" ? "Takeaway" : "Dine In"}
            </p>
            <p className="mt-1"><span className="font-bold uppercase tracking-wider text-stone-500 print:text-black/50">Payment:</span> Counter COD</p>
          </div>
        </div>

        {/* Itemized Table */}
        <div className="py-4 border-b border-stone-850/40 print:border-black/20">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="text-stone-500 font-bold uppercase tracking-wider text-[10px] print:text-black/60 border-b border-stone-850/20 print:border-black/10 pb-2">
                <th className="pb-2">Particulars</th>
                <th className="text-center pb-2">Qty</th>
                <th className="text-right pb-2">Rate</th>
                <th className="text-right pb-2">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-900/30 print:divide-black/5">
              {order.items.map((item) => (
                <tr key={item.id} className="text-stone-300 print:text-black">
                  <td className="py-2.5 font-medium flex items-center gap-1">
                    <span
                      className={`h-2.5 w-2.5 rounded-full border text-[5px] font-extrabold flex items-center justify-center shrink-0 print:hidden ${
                        item.isVeg ? "border-emerald-500 text-emerald-500" : "border-red-500 text-red-500"
                      }`}
                    >
                      ●
                    </span>
                    {item.name}
                  </td>
                  <td className="text-center py-2.5 font-semibold">{item.quantity}</td>
                  <td className="text-right py-2.5 text-stone-400 print:text-black/80">₹{item.price}</td>
                  <td className="text-right py-2.5 font-bold text-stone-200 print:text-black">₹{item.price * item.quantity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Invoice Summary Totals */}
        <div className="py-4 space-y-2 text-xs border-b border-stone-850/40 print:border-black/20 text-stone-400 print:text-black/80">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span className="font-semibold text-stone-300 print:text-black">₹{originalSubtotal}</span>
          </div>

          {discountAmount > 0 && (
            <div className="flex justify-between text-emerald-500 print:text-emerald-700 font-medium">
              <span>Applied Promo Discount</span>
              <span>-₹{discountAmount}</span>
            </div>
          )}

          <div className="flex justify-between">
            <span>CGST (5.0%)</span>
            <span>₹{order.cgst}</span>
          </div>

          <div className="flex justify-between">
            <span>SGST (5.0%)</span>
            <span>₹{order.sgst}</span>
          </div>

          <div className="pt-3 border-t border-stone-850/40 print:border-black/10 flex justify-between items-baseline">
            <span className="font-extrabold text-white text-sm print:text-black">Grand Total</span>
            <span className="text-xl font-black text-orange-400 print:text-orange-600">₹{order.grandTotal}</span>
          </div>
        </div>

        {/* Footer Billing Note */}
        <div className="pt-4 flex flex-col items-center justify-center text-center">
          <span className="rounded bg-amber-500/10 text-amber-500 border border-amber-500/20 px-2 py-0.5 text-[9px] font-extrabold tracking-widest uppercase flex items-center gap-1 print:border-black/20 print:text-black/80">
            <DollarSign className="h-3 w-3" /> Pay at Counter (COD)
          </span>
          <p className="text-[10px] text-stone-500 mt-2 leading-relaxed max-w-[280px] print:text-black/60">
            {order.orderType === "takeaway" 
              ? "Thank you for ordering takeaway! Enjoy your fresh farm-cooked Indian cuisine."
              : "Thank you for dining with us! Sree Nookambika Dhaba serves fresh farm-cooked Indian cuisine."}
          </p>
        </div>
      </div>

      {/* Done dining and feedback link */}
      <div className="mt-6 p-5 rounded-3xl border border-orange-500/15 bg-gradient-to-r from-orange-500/[0.03] to-amber-500/[0.03] text-center space-y-4 print:hidden">
        <h3 className="text-xs font-bold text-orange-400 uppercase tracking-widest flex items-center justify-center gap-1.5">
          <Sparkles className="h-4 w-4 animate-pulse" /> Rate Your Experience
        </h3>
        <p className="text-xs text-stone-500 leading-relaxed max-w-sm mx-auto">
          Please click below to leave a quick rating for each of your ordered food items. Your feedback directly impacts our dhaba chefs!
        </p>
        <button
          onClick={handleProceedFeedback}
          className="w-full rounded-2xl bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-bold text-xs py-3 px-6 shadow-md flex items-center justify-center gap-1.5 transition-colors"
        >
          <span>Proceed to Itemized Feedback</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
