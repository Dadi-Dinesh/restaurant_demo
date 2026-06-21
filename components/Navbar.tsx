"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ShoppingCart, Flame, Grid3X3, ChevronDown, User, Shield, BookOpen } from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [tableNumber, setTableNumber] = useState<string | null>(null);
  const [cartCount, setCartCount] = useState<number>(0);
  const [staffMenuOpen, setStaffMenuOpen] = useState<boolean>(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const isAdmin = pathname.startsWith("/admin");
  const isWaiter = pathname.startsWith("/waiter");

  useEffect(() => {
    // Read table number from localStorage
    const savedTable = localStorage.getItem("dhaba_table_number");
    setTableNumber(savedTable);

    // Read cart count
    const updateCartCount = () => {
      const cart = localStorage.getItem("dhaba_cart");
      if (cart) {
        try {
          const items = JSON.parse(cart);
          const count = items.reduce((acc: number, item: any) => acc + item.quantity, 0);
          setCartCount(count);
        } catch {
          setCartCount(0);
        }
      } else {
        setCartCount(0);
      }
    };

    updateCartCount();

    // Listen to custom event for cart updates
    window.addEventListener("cartUpdated", updateCartCount);
    // Listen to storage events (in case of multi-tab or local changes)
    window.addEventListener("storage", updateCartCount);

    // Dynamic polling check for table change
    const interval = setInterval(() => {
      const curTable = localStorage.getItem("dhaba_table_number");
      if (curTable !== tableNumber) {
        setTableNumber(curTable);
      }
      updateCartCount();
    }, 1500);

    // Click outside dropdown handler
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setStaffMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      window.removeEventListener("cartUpdated", updateCartCount);
      window.removeEventListener("storage", updateCartCount);
      document.removeEventListener("mousedown", handleClickOutside);
      clearInterval(interval);
    };
  }, [tableNumber]);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-orange-500/10 bg-stone-950/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <div className="flex items-center gap-1">
          <Link
            href="/"
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 via-orange-500 to-red-600 shadow-lg shadow-orange-500/20 hover:rotate-6 transition-transform"
            title="Dhaba Home"
          >
            <Flame className="h-5 w-5 text-white" />
          </Link>
          <Link href="/" className="flex items-center gap-1">
            <span className="hidden xs:block font-bold text-lg text-amber-50 bg-gradient-to-r from-amber-500 via-orange-400 to-amber-200 bg-clip-text text-transparent ml-2">
              Sree Nookambika
            </span>
            <span className="text-xs bg-amber-500/10 text-amber-500 border border-amber-500/20 rounded-md px-1.5 py-0.5 font-medium ml-1">
              Dhaba
            </span>
          </Link>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3">
          {/* Staff Portals Switcher */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setStaffMenuOpen(!staffMenuOpen)}
              className="flex items-center gap-1.5 text-xs font-bold bg-stone-900 border border-stone-850 hover:border-orange-500/30 text-stone-300 rounded-full px-3.5 py-1.5 transition-colors focus:outline-none"
            >
              <span>Staff Portals</span>
              <ChevronDown className={`h-3 w-3 transition-transform duration-250 ${staffMenuOpen ? "rotate-180" : ""}`} />
            </button>

            {/* Dropdown Menu */}
            {staffMenuOpen && (
              <div className="absolute right-0 mt-2 w-48 rounded-2xl border border-stone-850 bg-stone-900/95 p-2 shadow-2xl backdrop-blur-md flex flex-col gap-1 z-50">
                <span className="px-2.5 py-1.5 text-[9px] font-extrabold uppercase tracking-widest text-stone-500 border-b border-stone-850/50 mb-1">
                  Navigate Workspace
                </span>
                <Link
                  href="/"
                  onClick={() => setStaffMenuOpen(false)}
                  className={`flex items-center gap-2 px-2.5 py-2 text-xs font-semibold rounded-xl transition-all ${
                    !isAdmin && !isWaiter
                      ? "bg-orange-500/10 text-orange-400"
                      : "text-stone-400 hover:text-stone-200 hover:bg-stone-850/50"
                  }`}
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Customer View</span>
                </Link>
                
                <Link
                  href="/waiter"
                  onClick={() => setStaffMenuOpen(false)}
                  className={`flex items-center gap-2 px-2.5 py-2 text-xs font-semibold rounded-xl transition-all ${
                    isWaiter
                      ? "bg-orange-500/10 text-orange-400"
                      : "text-stone-400 hover:text-stone-200 hover:bg-stone-850/50"
                  }`}
                >
                  <User className="h-3.5 w-3.5" />
                  <span>Waiter Portal</span>
                </Link>

                <Link
                  href="/admin"
                  onClick={() => setStaffMenuOpen(false)}
                  className={`flex items-center gap-2 px-2.5 py-2 text-xs font-semibold rounded-xl transition-all ${
                    isAdmin
                      ? "bg-orange-500/10 text-orange-400"
                      : "text-stone-400 hover:text-stone-200 hover:bg-stone-850/50"
                  }`}
                >
                  <Shield className="h-3.5 w-3.5" />
                  <span>Admin Portal</span>
                </Link>
              </div>
            )}
          </div>

          {/* Active Table Badge */}
          {!isAdmin && !isWaiter && tableNumber && (
            <Link
              href="/table-select"
              className="flex items-center gap-1 text-xs font-semibold bg-gradient-to-r from-stone-900 to-stone-850 border border-orange-500/20 text-orange-400 rounded-full px-3 py-1.5 hover:border-orange-500/40 transition-colors"
            >
              <Grid3X3 className="h-3 w-3" />
              <span>Table {tableNumber}</span>
            </Link>
          )}

          {/* Floating Cart Indicator */}
          {!isAdmin && !isWaiter && pathname !== "/cart" && pathname !== "/table-select" && (
            <Link
              href="/cart"
              className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-stone-900 border border-stone-800 text-stone-300 hover:text-amber-500 hover:border-amber-500/30 transition-all shadow-inner"
            >
              <ShoppingCart className="h-4.5 w-4.5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-gradient-to-r from-orange-500 to-red-600 text-[10px] font-bold text-white ring-2 ring-stone-950 animate-bounce">
                  {cartCount}
                </span>
              )}
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
