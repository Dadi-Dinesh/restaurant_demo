"use client";

import { useState, useEffect } from "react";
import { Percent, Plus, Tag, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { Offer } from "@/lib/db";

export default function AdminOffersPage() {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);

  // Form Field State
  const [title, setTitle] = useState("");
  const [code, setCode] = useState("");
  const [discountPercentage, setDiscountPercentage] = useState("");
  const [description, setDescription] = useState("");
  const [submitLoading, setSubmitLoading] = useState(false);

  const fetchOffers = async () => {
    try {
      const res = await fetch("/api/offers");
      if (res.ok) {
        const data = await res.json();
        setOffers(data || []);
      }
    } catch (err) {
      console.error("Failed to load offers:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOffers();
  }, []);

  const handleToggleOffer = async (offer: Offer) => {
    const updatedStatus = !offer.active;
    try {
      const res = await fetch("/api/offers", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: offer.id, active: updatedStatus }),
      });

      if (res.ok) {
        setOffers((prev) =>
          prev.map((o) => (o.id === offer.id ? { ...o, active: updatedStatus } : o))
        );
      }
    } catch (err) {
      console.error("Failed to toggle offer status:", err);
    }
  };

  const handleCreateOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !code || !discountPercentage) return;

    setSubmitLoading(true);
    const offerPayload = {
      title,
      code: code.trim().toUpperCase(),
      discountPercentage: parseInt(discountPercentage) || 0,
      description,
      active: true,
    };

    try {
      const res = await fetch("/api/offers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(offerPayload),
      });

      if (res.ok) {
        const data = await res.json();
        setOffers((prev) => [...prev, data]);
        setTitle("");
        setCode("");
        setDiscountPercentage("");
        setDescription("");
      }
    } catch (err) {
      console.error("Failed to create offer:", err);
    } finally {
      setSubmitLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <span className="text-[10px] font-extrabold uppercase tracking-widest text-orange-500">Marketing Terminal</span>
        <h1 className="text-2xl font-black text-white mt-1">Offers & Promo Banners</h1>
        <p className="text-xs text-stone-500 mt-0.5">Configure discounts, coupons, and seasonal banner alerts.</p>
      </div>

      {loading ? (
        <div className="flex h-64 flex-col items-center justify-center gap-3">
          <Loader2 className="h-8 w-8 text-orange-500 animate-spin" />
          <span className="text-xs text-stone-500 font-bold uppercase tracking-wider">Syncing promo codes...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* List of Offers */}
          <div className="lg:col-span-2 space-y-4">
            <h2 className="text-sm font-bold text-stone-300 uppercase tracking-widest flex items-center gap-1.5 pb-2 border-b border-stone-900">
              <Percent className="h-4.5 w-4.5 text-orange-400" /> Active Campaigns
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {offers.map((offer) => (
                <div
                  key={offer.id}
                  className={`p-5 rounded-3xl border flex flex-col justify-between min-h-[140px] transition-all ${
                    offer.active
                      ? "bg-stone-900/40 border-stone-850"
                      : "bg-stone-900/10 border-stone-950 opacity-60"
                  }`}
                >
                  <div>
                    <div className="flex justify-between items-start gap-2">
                      <span className="text-xs font-black text-stone-250">{offer.title}</span>
                      <button
                        onClick={() => handleToggleOffer(offer)}
                        className={`text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded border shrink-0 ${
                          offer.active
                            ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                            : "bg-red-500/10 text-red-400 border-red-500/20"
                        }`}
                      >
                        {offer.active ? "Active" : "Disabled"}
                      </button>
                    </div>
                    <p className="text-[10px] text-stone-500 mt-2 leading-relaxed">{offer.description}</p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-stone-850/50 pt-3">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-orange-400 bg-stone-950 px-2.5 py-1 border border-stone-850 rounded-xl">
                      {offer.code}
                    </span>
                    <span className="text-xs font-bold text-stone-400">
                      {offer.discountPercentage > 0 ? `${offer.discountPercentage}% Off` : "Promo Item"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Create Offer Form */}
          <div className="space-y-4">
            <h2 className="text-sm font-bold text-stone-300 uppercase tracking-widest flex items-center gap-1.5 pb-2 border-b border-stone-900">
              <Tag className="h-4.5 w-4.5 text-orange-400" /> Create Coupon
            </h2>

            <div className="p-5 rounded-3xl border border-stone-900 bg-stone-900/20">
              <form onSubmit={handleCreateOffer} className="space-y-4 text-xs">
                <div>
                  <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1">
                    Promo Title
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="E.g., Special Diwali Bonanza"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full rounded-xl border border-stone-800 bg-stone-950 px-3.5 py-2.5 text-stone-200 focus:border-orange-500/50 focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1">
                    Promo Code (Uppercase)
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="E.g., DIWALI50"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    className="w-full rounded-xl border border-stone-800 bg-stone-950 px-3.5 py-2.5 text-stone-200 focus:border-orange-500/50 focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1">
                    Discount Percentage (0-100)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    required
                    placeholder="E.g., 15"
                    value={discountPercentage}
                    onChange={(e) => setDiscountPercentage(e.target.value)}
                    className="w-full rounded-xl border border-stone-800 bg-stone-950 px-3.5 py-2.5 text-stone-200 focus:border-orange-500/50 focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1">
                    Description Details
                  </label>
                  <textarea
                    rows={3}
                    placeholder="E.g., Get flat 15% discount on all curries above ₹250."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full rounded-xl border border-stone-800 bg-stone-950 px-3.5 py-2 text-stone-200 focus:border-orange-500/50 focus:outline-none transition-colors resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitLoading}
                  className="w-full rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold py-2.5 shadow-lg shadow-orange-500/10 flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
                >
                  {submitLoading ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Creating...</span>
                    </>
                  ) : (
                    <>
                      <Plus className="h-3.5 w-3.5" />
                      <span>Publish Coupon</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
