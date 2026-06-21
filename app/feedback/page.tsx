"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Star, MessageSquare, Heart, AlertCircle, Sparkles, CheckCircle2, ArrowRight, Loader2 } from "lucide-react";
import { Order } from "@/lib/db";
import Link from "next/link";

const EMOJIS = ["😠", "🙁", "😐", "🙂", "😍"];

export default function FeedbackPage() {
  const router = useRouter();
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);
  const [tableNumber, setTableNumber] = useState<string | null>(null);
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  // Form State
  const [overallRating, setOverallRating] = useState<number>(5); // 1 to 5
  const [comments, setComments] = useState("");
  const [dishRatings, setDishRatings] = useState<{ [dishId: string]: number }>({});
  const [submitting, setSubmitting] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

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
            // Pre-fill ratings with 5 stars
            const ratings: { [dishId: string]: number } = {};
            match.items.forEach((item) => {
              ratings[item.id] = 5;
            });
            setDishRatings(ratings);
          }
        }
      } catch (err) {
        console.error("Failed to load feedback details:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, []);

  const handleDishRatingChange = (dishId: string, rating: number) => {
    setDishRatings((prev) => ({
      ...prev,
      [dishId]: rating,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tableNumber) return;

    setSubmitting(true);
    try {
      // 1. Submit Feedback details
      await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: activeOrderId || undefined,
          tableNumber: parseInt(tableNumber),
          overallRating,
          comments,
          dishRatings,
        }),
      });

      // 2. Settle table state (release table)
      if (activeOrderId) {
        await fetch(`/api/orders/${activeOrderId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "done_dining",
            tableNumber: parseInt(tableNumber),
          }),
        });
      }

      // 3. Clear Local Storage Session
      localStorage.removeItem("dhaba_current_order_id");
      localStorage.removeItem("dhaba_table_number");
      localStorage.removeItem("dhaba_cart");
      
      // Dispatch global events for header reload
      window.dispatchEvent(new Event("cartUpdated"));

      setIsCompleted(true);
    } catch (err) {
      console.error("Failed to submit feedback:", err);
      alert("Error submitting feedback. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[70vh] flex-col items-center justify-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-orange-500 border-t-transparent" />
        <span className="text-xs text-stone-500 font-bold uppercase tracking-wider">Loading rating card...</span>
      </div>
    );
  }

  // If already submitted review during session, show thank you screen
  if (isCompleted) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center flex flex-col items-center justify-center min-h-[75vh] gap-6">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 20 }}
          className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400"
        >
          <CheckCircle2 className="h-10 w-10" />
        </motion.div>

        <div>
          <span className="text-xs font-bold text-orange-500 uppercase tracking-widest block mb-1">
            Feedback Submitted
          </span>
          <h1 className="text-3xl font-extrabold text-white">Dhanyavaad!</h1>
          <p className="mt-3 text-stone-400 text-sm leading-relaxed">
            Thank you for dining at **Sree Nookambika Family Dhaba**! Your valuable rating has been recorded, and your table is now checked out.
          </p>
        </div>

        <Link
          href="/"
          className="rounded-2xl bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-bold text-xs py-3 px-8 shadow-lg shadow-orange-500/25 flex items-center justify-center gap-1.5 transition-transform active:scale-[0.98]"
        >
          <span>Return to Homepage</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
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
          <h2 className="text-xl font-bold text-stone-200">No Review Active</h2>
          <p className="mt-2 text-stone-500 text-xs leading-relaxed max-w-xs mx-auto">
            You don't have an active order session to rate.
          </p>
        </div>
        <Link
          href="/"
          className="rounded-2xl bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-bold text-xs py-3 px-6 shadow-md transition-all flex items-center gap-1 mt-2"
        >
          <span>Go to Homepage</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="text-center max-w-md mx-auto mb-8">
        <span className="text-[10px] font-extrabold uppercase tracking-widest text-orange-500">Diner review</span>
        <h1 className="text-2xl font-extrabold text-white mt-1">Rate Your Dining</h1>
        <p className="text-xs text-stone-500 mt-1 leading-relaxed">
          Table {tableNumber} • Order {order.id}. Help us serve you better by rating your food items.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Overall Experience Emoji ratings */}
        <div className="p-6 rounded-3xl border border-stone-850 bg-stone-900/60 shadow-xl space-y-4 text-center">
          <h3 className="text-xs font-bold text-stone-300 uppercase tracking-widest flex items-center justify-center gap-1.5">
            <Heart className="h-4 w-4 text-orange-500 animate-pulse" /> Overall Dining Experience
          </h3>

          <div className="flex justify-center gap-4 py-2">
            {EMOJIS.map((emoji, idx) => {
              const val = idx + 1;
              const isSelected = overallRating === val;
              return (
                <button
                  key={val}
                  type="button"
                  onClick={() => setOverallRating(val)}
                  className={`text-3xl p-2 rounded-2xl transition-all duration-300 ${
                    isSelected ? "bg-orange-500/20 scale-125 ring-2 ring-orange-500/40" : "opacity-40 hover:opacity-80"
                  }`}
                >
                  {emoji}
                </button>
              );
            })}
          </div>

          <div className="text-[11px] font-bold text-orange-400">
            {overallRating === 1 && "Very Disappointed"}
            {overallRating === 2 && "Slightly Disappointed"}
            {overallRating === 3 && "Satisfactory / Okay"}
            {overallRating === 4 && "Delighted / Good"}
            {overallRating === 5 && "Absolutely Loved it!"}
          </div>
        </div>

        {/* Dish-by-Dish Rating */}
        <div className="p-6 rounded-3xl border border-stone-850 bg-stone-900/40 space-y-4">
          <h3 className="text-xs font-bold text-stone-300 uppercase tracking-widest border-b border-stone-850/40 pb-2 flex items-center gap-1.5">
            <Sparkles className="h-4 w-4 text-orange-400" /> Rate Ordered Dishes
          </h3>

          <div className="divide-y divide-stone-900/40">
            {order.items.map((item) => {
              const currentItemRating = dishRatings[item.id] || 5;

              return (
                <div key={item.id} className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span
                      className={`h-3 w-3 rounded border text-[5px] font-extrabold flex items-center justify-center shrink-0 ${
                        item.isVeg ? "border-emerald-500 text-emerald-500" : "border-red-500 text-red-500"
                      }`}
                    >
                      ●
                    </span>
                    <h4 className="font-bold text-xs text-stone-200">{item.name}</h4>
                  </div>

                  {/* Stars list */}
                  <div className="flex gap-1 shrink-0">
                    {[1, 2, 3, 4, 5].map((star) => {
                      const active = star <= currentItemRating;
                      return (
                        <button
                          key={star}
                          type="button"
                          onClick={() => handleDishRatingChange(item.id, star)}
                          className="p-1 text-stone-750 hover:text-amber-400 transition-colors"
                        >
                          <Star
                            className={`h-4.5 w-4.5 transition-transform active:scale-125 ${
                              active ? "text-amber-500 fill-amber-500" : "text-stone-750"
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Written Review */}
        <div className="p-6 rounded-3xl border border-stone-850 bg-stone-900/40 space-y-3">
          <h3 className="text-xs font-bold text-stone-300 uppercase tracking-widest flex items-center gap-1.5">
            <MessageSquare className="h-4 w-4 text-orange-400" /> Additional Comments
          </h3>
          <textarea
            placeholder="Tell us what you liked, spice tweaks, or suggest improvements to our dhaba chefs..."
            value={comments}
            onChange={(e) => setComments(e.target.value)}
            rows={3}
            className="w-full rounded-2xl border border-stone-800 bg-stone-950 px-4 py-3 text-xs text-stone-200 placeholder-stone-600 focus:border-orange-500/50 focus:outline-none focus:ring-1 focus:ring-orange-500/50 transition-colors resize-none"
          />
        </div>

        {/* Action Button */}
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-2xl bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-bold text-sm py-3.5 px-6 shadow-lg shadow-orange-500/25 flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Submitting review...</span>
            </>
          ) : (
            <>
              <span>Submit & Finish Dining</span>
              <ArrowRight className="h-4.5 w-4.5" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}
