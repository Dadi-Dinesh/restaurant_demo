"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ClipboardList,
  Grid3X3,
  ArrowLeft,
  Flame,
  LogOut,
  ShoppingBag
} from "lucide-react";

export default function WaiterLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    // For demo purposes, we automatically authorize waiters
    setAuthorized(true);
  }, []);

  const handleSignOut = () => {
    router.push("/");
  };

  if (!authorized) {
    return (
      <div className="flex h-screen w-screen flex-col items-center justify-center bg-stone-950 gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-orange-500 border-t-transparent" />
        <span className="text-xs text-stone-500 font-bold uppercase tracking-wider">Loading Waiter Workspace...</span>
      </div>
    );
  }

  const navigation = [
    { name: "Overview", href: "/waiter", icon: LayoutDashboard },
    { name: "Live Orders", href: "/waiter/orders", icon: ClipboardList },
    { name: "Takeaway Portal", href: "/waiter/takeaway", icon: ShoppingBag },
    { name: "Table Seating", href: "/waiter/tables", icon: Grid3X3 },
  ];

  return (
    <div className="flex min-h-screen bg-stone-950 text-stone-100">
      {/* Sidebar navigation */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 border-r border-stone-900 bg-stone-950 pt-16 z-30">
        <div className="flex-1 flex flex-col min-h-0 pt-4">
          {/* Waiter title */}
          <div className="px-4 py-2 mb-4">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-orange-500 block">
              Floor Staff Portal
            </span>
            <span className="text-sm font-extrabold text-stone-300">
              Waiter Terminal
            </span>
          </div>

          {/* Navigation Links */}
          <nav className="flex-1 px-2 space-y-1">
            {navigation.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`group flex items-center px-3 py-2.5 text-xs font-bold rounded-xl transition-all ${
                    isActive
                      ? "bg-gradient-to-r from-orange-500/10 to-amber-600/10 border-l-2 border-orange-500 text-orange-400 font-extrabold"
                      : "text-stone-400 hover:text-stone-200 hover:bg-stone-900"
                  }`}
                >
                  <item.icon
                    className={`mr-3 h-4.5 w-4.5 shrink-0 ${
                      isActive ? "text-orange-400" : "text-stone-500 group-hover:text-stone-300"
                    }`}
                  />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer shortcut */}
        <div className="p-4 border-t border-stone-900 flex flex-col gap-3">
          <Link
            href="/"
            className="flex items-center gap-2 text-xs text-stone-500 hover:text-orange-400 font-bold transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Customer View</span>
          </Link>
          <button
            onClick={handleSignOut}
            className="flex items-center gap-2 text-xs text-stone-500 hover:text-red-500 font-bold transition-colors text-left w-full"
          >
            <LogOut className="h-4 w-4" />
            <span>Exit Portal</span>
          </button>
        </div>
      </aside>

      {/* Main Content Pane */}
      <div className="flex flex-col md:pl-64 flex-1 min-w-0 max-w-full">
        {/* Mobile Header Nav bar indicator */}
        <div className="md:hidden sticky top-16 z-30 bg-stone-950/90 backdrop-blur-md px-4 py-3 border-b border-stone-900">
          <div className="bg-stone-900/60 border border-stone-850/60 p-1 rounded-2xl flex justify-between gap-1 w-full max-w-md mx-auto overflow-x-auto no-scrollbar">
            {navigation.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex-1 flex flex-col sm:flex-row items-center justify-center gap-1 py-2 px-2 text-[9px] sm:text-xs font-bold rounded-xl transition-all ${
                    isActive
                      ? "bg-gradient-to-r from-orange-500 to-amber-600 text-white shadow-md shadow-orange-500/10"
                      : "text-stone-400 hover:text-stone-200"
                  }`}
                >
                  <item.icon className="h-3.5 w-3.5" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </div>
        </div>

        <main className="flex-1 relative z-0 focus:outline-none">
          <div className="py-6 px-4 sm:px-6 lg:px-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
