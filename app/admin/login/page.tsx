"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Flame, Lock, User, AlertCircle, ArrowRight, Loader2 } from "lucide-react";
import Link from "next/link";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    // Simulated short delay
    setTimeout(() => {
      // Demo-only credentials validation
      if (
        (username.trim().toLowerCase() === "admin" && password === "admin") ||
        (username.trim().toLowerCase() === "admin" && password === "admin123")
      ) {
        localStorage.setItem("admin_logged_in", "true");
        router.push("/admin");
      } else {
        setError("Invalid username or password. (Hint: use admin / admin)");
        setLoading(false);
      }
    }, 1000);
  };

  return (
    <div className="relative min-h-[90vh] flex items-center justify-center bg-stone-950 px-4">
      {/* Glow Effects */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[400px] w-[400px] rounded-full bg-orange-600/10 blur-[100px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 100 }}
        className="w-full max-w-md p-8 rounded-3xl border border-stone-850 bg-stone-900/60 shadow-2xl backdrop-blur-md relative z-10"
      >
        {/* Header Branding */}
        <div className="text-center mb-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 via-orange-500 to-red-600 shadow-lg shadow-orange-500/20 mx-auto">
            <Flame className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-xl font-black text-white mt-4 uppercase tracking-tight">
            Sree Nookambika
          </h1>
          <p className="text-[10px] font-extrabold text-orange-500 uppercase tracking-widest mt-0.5">
            Admin Portal Access
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-red-500/20 bg-red-500/5 p-3.5 text-xs text-red-400 flex items-start gap-2 leading-relaxed">
            <AlertCircle className="h-4.5 w-4.5 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-4 text-xs">
          <div>
            <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1">
              Username
            </label>
            <div className="relative">
              <User className="absolute left-3.5 top-3 h-4 w-4 text-stone-600" />
              <input
                type="text"
                required
                placeholder="Enter username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full rounded-2xl border border-stone-800 bg-stone-950/70 pl-10 pr-4 py-3 text-stone-200 placeholder-stone-600 focus:border-orange-500/50 focus:outline-none focus:ring-1 focus:ring-orange-500/50 transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 h-4 w-4 text-stone-600" />
              <input
                type="password"
                required
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-2xl border border-stone-800 bg-stone-950/70 pl-10 pr-4 py-3 text-stone-200 placeholder-stone-600 focus:border-orange-500/50 focus:outline-none focus:ring-1 focus:ring-orange-500/50 transition-colors"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-2xl bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-bold text-sm py-3 px-6 shadow-lg shadow-orange-500/10 flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50 mt-6"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Authenticating...</span>
              </>
            ) : (
              <>
                <span>Sign In to Dashboard</span>
                <ArrowRight className="h-4.5 w-4.5" />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-stone-850/50 text-center">
          <Link
            href="/"
            className="text-[10px] text-stone-500 hover:text-orange-400 font-bold transition-colors"
          >
            ← Return to Table Seating
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
