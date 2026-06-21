"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingBag, ArrowLeft, Plus, Minus, Trash2, Tag, Percent, Receipt, FileText, ChevronRight, Loader2, AlertCircle, CheckCircle } from "lucide-react";
import Link from "next/link";
import { Offer } from "@/lib/db";

export default function CartPage() {
  const router = useRouter();
  const [tableNumber, setTableNumber] = useState<string | null>(null);
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);
  
  // Cart & Order State
  const [cartItems, setCartItems] = useState<any[]>([]);
  const [cookingNotes, setCookingNotes] = useState("");
  const [placeLoading, setPlaceLoading] = useState(false);
  
  // Offers/Coupon State
  const [couponCode, setCouponCode] = useState("");
  const [appliedOffer, setAppliedOffer] = useState<Offer | null>(null);
  const [couponError, setCouponError] = useState("");
  const [couponSuccess, setCouponSuccess] = useState("");
  const [availableOffers, setAvailableOffers] = useState<Offer[]>([]);

  useEffect(() => {
    // Check table selection
    const savedTable = localStorage.getItem("dhaba_table_number");
    if (!savedTable) {
      router.push("/table-select");
      return;
    }
    setTableNumber(savedTable);

    // Read active order if any
    const savedOrderId = localStorage.getItem("dhaba_current_order_id");
    setActiveOrderId(savedOrderId);

    // Read Cart
    const savedCart = localStorage.getItem("dhaba_cart");
    if (savedCart) {
      try {
        setCartItems(JSON.parse(savedCart));
      } catch {
        setCartItems([]);
      }
    }

    // Load active offers
    const fetchOffers = async () => {
      try {
        const res = await fetch("/api/offers");
        const data = await res.json();
        setAvailableOffers(data || []);
      } catch (err) {
        console.error("Failed to load coupons", err);
      }
    };
    fetchOffers();
  }, [router]);

  const updateQuantity = (id: string, delta: number) => {
    const updated = cartItems
      .map((item) => {
        if (item.id === id) {
          const newQty = item.quantity + delta;
          return { ...item, quantity: newQty };
        }
        return item;
      })
      .filter((item) => item.quantity > 0);

    setCartItems(updated);
    localStorage.setItem("dhaba_cart", JSON.stringify(updated));
    window.dispatchEvent(new Event("cartUpdated"));
  };

  const removeItem = (id: string) => {
    const updated = cartItems.filter((item) => item.id !== id);
    setCartItems(updated);
    localStorage.setItem("dhaba_cart", JSON.stringify(updated));
    window.dispatchEvent(new Event("cartUpdated"));
  };

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError("");
    setCouponSuccess("");

    if (!couponCode) return;

    const offer = availableOffers.find(
      (o) => o.code.toLowerCase() === couponCode.trim().toLowerCase() && o.active
    );

    if (offer) {
      setAppliedOffer(offer);
      setCouponSuccess(`Coupon '${offer.code}' applied successfully! (${offer.discountPercentage}% Discount)`);
      setCouponCode("");
    } else {
      setCouponError("Invalid or expired coupon code.");
      setAppliedOffer(null);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedOffer(null);
    setCouponSuccess("");
    setCouponError("");
  };

  // Calculations
  const getSubtotal = () => {
    return cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  };

  const getDiscount = (subtotal: number) => {
    if (!appliedOffer) return 0;
    return Math.round((subtotal * appliedOffer.discountPercentage / 100) * 100) / 100;
  };

  const getTaxes = (taxableAmount: number) => {
    const cgst = Math.round((taxableAmount * 0.05) * 100) / 100;
    const sgst = Math.round((taxableAmount * 0.05) * 100) / 100;
    return { cgst, sgst };
  };

  const subtotal = getSubtotal();
  const discount = getDiscount(subtotal);
  const taxableAmount = subtotal - discount;
  const { cgst, sgst } = getTaxes(taxableAmount);
  const grandTotal = taxableAmount + cgst + sgst;

  const handlePlaceOrder = async () => {
    if (cartItems.length === 0 || !tableNumber) return;

    setPlaceLoading(true);
    try {
      const isTakeaway = tableNumber === "takeaway";
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tableNumber: isTakeaway ? 0 : parseInt(tableNumber),
          orderType: isTakeaway ? "takeaway" : "dine_in",
          items: cartItems,
          notes: cookingNotes,
        }),
      });

      if (res.ok) {
        const orderData = await res.json();
        
        // Save current active order ID to track it
        localStorage.setItem("dhaba_current_order_id", orderData.id);
        
        // Clear local cart
        localStorage.removeItem("dhaba_cart");
        window.dispatchEvent(new Event("cartUpdated"));
        
        // Forward to tracking page
        router.push("/order-tracking");
      } else {
        const errorData = await res.json();
        alert(errorData.error || "Failed to place order. Please try again.");
      }
    } catch (err) {
      console.error("Failed to place order:", err);
      alert("Something went wrong. Please try again.");
    } finally {
      setPlaceLoading(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-stone-900 border border-stone-850 text-stone-600">
          <ShoppingBag className="h-7 w-7" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-stone-200">Your Basket is Empty</h2>
          <p className="mt-2 text-stone-500 text-xs leading-relaxed max-w-xs mx-auto">
            Browse Sree Nookambika’s delicacies and add them to your order to dine.
          </p>
        </div>
        <Link
          href="/menu"
          className="rounded-2xl bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-bold text-xs py-3 px-6 shadow-md transition-all flex items-center gap-1 mt-2"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Go to Menu Card</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <Link
          href="/menu"
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-stone-900 border border-stone-800 text-stone-400 hover:text-orange-400 hover:border-orange-500/20 transition-all"
        >
          <ArrowLeft className="h-4.5 w-4.5" />
        </Link>
        <div>
          <h1 className="text-2xl font-extrabold text-white">Your Order Basket</h1>
          <p className="text-xs text-stone-500 mt-0.5">
            {tableNumber === "takeaway" ? "Self-Pickup Takeaway Order" : `Dining at Table ${tableNumber}`}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left Side: Items & Notes */}
        <div className="md:col-span-2 space-y-6">
          {/* Items List */}
          <div className="rounded-3xl border border-stone-900 bg-stone-900/10 p-5 space-y-4">
            <h3 className="text-sm font-bold text-stone-300 uppercase tracking-wider flex items-center gap-1.5 pb-3 border-b border-stone-900/50">
              <ShoppingBag className="h-4.5 w-4.5 text-orange-400" />
              Selected Items ({cartItems.reduce((sum, item) => sum + item.quantity, 0)})
            </h3>

            <div className="divide-y divide-stone-900/30">
              {cartItems.map((item) => (
                <div key={item.id} className="py-4 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`h-3.5 w-3.5 rounded border text-[6px] font-extrabold flex items-center justify-center shrink-0 ${
                          item.isVeg ? "border-emerald-500 text-emerald-500" : "border-red-500 text-red-500"
                        }`}
                      >
                        ●
                      </span>
                      <h4 className="font-bold text-sm text-stone-200 truncate">{item.name}</h4>
                    </div>
                    <span className="text-xs font-semibold text-orange-400 mt-1 block">
                      ₹{item.price} <span className="text-stone-600">x {item.quantity}</span>
                    </span>
                  </div>

                  {/* Quantity Controls */}
                  <div className="flex items-center gap-2.5 shrink-0">
                    <div className="flex items-center rounded-xl bg-stone-950 border border-stone-850 p-1">
                      <button
                        onClick={() => updateQuantity(item.id, -1)}
                        className="p-1 text-stone-400 hover:text-orange-400 transition-colors"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="text-xs font-bold text-stone-200 px-2.5 min-w-[20px] text-center">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.id, 1)}
                        className="p-1 text-stone-400 hover:text-orange-400 transition-colors"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <button
                      onClick={() => removeItem(item.id)}
                      className="p-2 text-stone-600 hover:text-red-500 hover:bg-red-500/5 rounded-xl transition-all"
                    >
                      <Trash2 className="h-4.5 w-4.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Cooking Instructions */}
          <div className="rounded-3xl border border-stone-900 bg-stone-900/10 p-5">
            <h3 className="text-sm font-bold text-stone-300 uppercase tracking-wider flex items-center gap-1.5 pb-3 border-b border-stone-900/50 mb-3">
              <FileText className="h-4.5 w-4.5 text-orange-400" />
              Cooking Instructions
            </h3>
            <textarea
              placeholder="E.g., Make the Biryani spicy, Naan extra butter, or suggest spice preference..."
              value={cookingNotes}
              onChange={(e) => setCookingNotes(e.target.value)}
              rows={3}
              className="w-full rounded-2xl border border-stone-800 bg-stone-950 px-4 py-3 text-xs text-stone-200 placeholder-stone-600 focus:border-orange-500/50 focus:outline-none focus:ring-1 focus:ring-orange-500/50 transition-colors resize-none"
            />
          </div>
        </div>

        {/* Right Side: Totals & Order Button */}
        <div className="space-y-6">
          {/* Coupon Form */}
          <div className="p-5 rounded-3xl border border-stone-850 bg-stone-900/60 shadow-xl">
            <h3 className="text-xs font-bold text-stone-300 uppercase tracking-wider flex items-center gap-1.5 mb-3">
              <Tag className="h-4 w-4 text-orange-400" />
              Apply Coupon
            </h3>

            {appliedOffer ? (
              <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 flex items-start justify-between gap-3 text-xs">
                <div>
                  <p className="font-bold text-emerald-400 flex items-center gap-1">
                    <CheckCircle className="h-4 w-4" />
                    Coupon Applied
                  </p>
                  <p className="text-[10px] text-stone-400 mt-1 leading-relaxed">{couponSuccess}</p>
                </div>
                <button
                  onClick={handleRemoveCoupon}
                  className="text-[10px] font-bold text-red-400 hover:underline shrink-0"
                >
                  Remove
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyCoupon} className="space-y-3">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Enter code (e.g. BIRYANI10)"
                    value={couponCode}
                    onChange={(e) => {
                      setCouponCode(e.target.value.toUpperCase());
                      setCouponError("");
                    }}
                    className="flex-1 rounded-xl border border-stone-800 bg-stone-950 px-3.5 py-2 text-xs text-stone-200 focus:border-orange-500/50 focus:outline-none transition-colors"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-orange-400 font-bold text-xs px-4"
                  >
                    Apply
                  </button>
                </div>
                {couponError && (
                  <p className="text-[10px] text-red-500 flex items-center gap-1 leading-none mt-1">
                    <AlertCircle className="h-3 w-3" />
                    <span>{couponError}</span>
                  </p>
                )}
                {/* List available codes summary */}
                <div className="pt-2 border-t border-stone-850/50 flex flex-wrap gap-1.5">
                  <span className="text-[9px] text-stone-500 font-bold uppercase block w-full mb-0.5">Codes available:</span>
                  {availableOffers.map(o => (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => setCouponCode(o.code)}
                      className="text-[9px] font-bold bg-stone-950 px-2 py-0.5 border border-stone-850 rounded hover:border-orange-500/20 text-stone-400 hover:text-orange-400"
                    >
                      {o.code} ({o.discountPercentage}%)
                    </button>
                  ))}
                </div>
              </form>
            )}
          </div>

          {/* Bill summary */}
          <div className="p-5 rounded-3xl border border-stone-850 bg-stone-900/60 shadow-xl space-y-4">
            <h3 className="text-xs font-bold text-stone-300 uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-stone-850/50">
              <Receipt className="h-4 w-4 text-orange-400" />
              Bill Summary
            </h3>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between text-stone-500">
                <span>Subtotal</span>
                <span>₹{subtotal}</span>
              </div>

              {discount > 0 && (
                <div className="flex justify-between text-emerald-500 font-medium">
                  <span className="flex items-center gap-1">
                    <Percent className="h-3 w-3" />
                    Discount ({appliedOffer?.code})
                  </span>
                  <span>-₹{discount}</span>
                </div>
              )}

              <div className="flex justify-between text-stone-500">
                <span>CGST (5%)</span>
                <span>₹{cgst}</span>
              </div>

              <div className="flex justify-between text-stone-500">
                <span>SGST (5%)</span>
                <span>₹{sgst}</span>
              </div>

              <div className="pt-3 border-t border-stone-850 flex justify-between items-baseline">
                <span className="font-bold text-stone-200">Grand Total</span>
                <span className="text-xl font-extrabold text-orange-400">₹{grandTotal}</span>
              </div>
            </div>

            <div className="bg-stone-950/60 p-3 rounded-xl border border-stone-850 flex items-start gap-2 text-[10px] text-stone-500 leading-relaxed">
              <AlertCircle className="h-3.5 w-3.5 shrink-0 text-orange-500/60 mt-0.5" />
              <span>
                {activeOrderId
                  ? `Active order detected (ID: ${activeOrderId}). These items will append directly to your current order, and you can settle the combined bill all at once.`
                  : `By placing this order, you are committing to order at Table ${tableNumber}. Payment will be settled at checkout.`
                }
              </span>
            </div>

            <button
              onClick={handlePlaceOrder}
              disabled={placeLoading}
              className="w-full rounded-2xl bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-bold text-sm py-3 px-6 shadow-lg shadow-orange-500/20 flex items-center justify-center gap-1.5 transition-all disabled:opacity-50"
            >
              {placeLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Submitting to Kitchen...</span>
                </>
              ) : (
                <>
                  <span>{activeOrderId ? "Add to Existing Order" : "Place Order"}</span>
                  <ChevronRight className="h-4.5 w-4.5" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
