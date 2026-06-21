"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Grid3X3, Users, Check, Flame, ChevronRight, UserPlus, Clock, Phone, Loader2 } from "lucide-react";
import { Table, WaitingCustomer } from "@/lib/db";

export default function TableSelectPage() {
  const router = useRouter();
  const [tables, setTables] = useState<Table[]>([]);
  const [waitingList, setWaitingList] = useState<WaitingCustomer[]>([]);
  const [loading, setLoading] = useState(true);

  // Waiting list form state
  const [custName, setCustName] = useState("");
  const [custPhone, setCustPhone] = useState("");
  const [custGuests, setCustGuests] = useState("2");
  const [submitLoading, setSubmitLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  const fetchTables = async () => {
    try {
      const res = await fetch("/api/tables");
      const data = await res.json();
      setTables(data.tables || []);
      setWaitingList(data.waitingList || []);
    } catch (error) {
      console.error("Failed to load tables:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTables();
    // Poll table status every 5 seconds
    const interval = setInterval(fetchTables, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleSelectTable = async (tableId: number) => {
    try {
      // Mark table as occupied in the backend
      const res = await fetch("/api/tables", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: tableId, status: "occupied" }),
      });

      if (res.ok) {
        localStorage.setItem("dhaba_table_number", tableId.toString());
        router.push("/menu");
      }
    } catch (error) {
      console.error("Error setting table:", error);
    }
  };

  const handleAddWaiting = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!custName || !custGuests) return;

    setSubmitLoading(true);
    try {
      const res = await fetch("/api/tables", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "add_waiting",
          customerName: custName,
          phone: custPhone,
          guests: parseInt(custGuests),
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setWaitingList(data);
        setCustName("");
        setCustPhone("");
        setCustGuests("2");
        setSuccessMsg("Successfully registered on the waiting list! We will notify you when a table is ready.");
        setTimeout(() => setSuccessMsg(""), 5000);
      }
    } catch (error) {
      console.error("Error adding to waiting list:", error);
    } finally {
      setSubmitLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <h1 className="text-3xl font-extrabold text-white tracking-tight sm:text-4xl">
          Select Your Seating
        </h1>
        <p className="mt-3 text-stone-400 text-sm font-light">
          Verify your physical table number and select it below to proceed to the menu card.
        </p>
      </div>

      {loading ? (
        <div className="flex h-64 flex-col items-center justify-center gap-3">
          <Loader2 className="h-8 w-8 text-orange-500 animate-spin" />
          <span className="text-sm text-stone-500 font-semibold">Loading live seating plan...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Grid of Tables */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-stone-200 flex items-center gap-1.5">
                <Grid3X3 className="h-4.5 w-4.5 text-orange-400" />
                Dhaba Floor Plan
              </h2>
              <div className="flex gap-4 text-xs font-semibold text-stone-400">
                <span className="flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 border border-emerald-400/20" />
                  Available
                </span>
                <span className="flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-full bg-orange-600 border border-orange-500/20 animate-pulse" />
                  Occupied
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {tables.map((table) => {
                const isOccupied = table.status === "occupied";
                return (
                  <motion.button
                    key={table.id}
                    onClick={() => !isOccupied && handleSelectTable(table.id)}
                    whileHover={!isOccupied ? { scale: 1.02 } : {}}
                    whileTap={!isOccupied ? { scale: 0.98 } : {}}
                    disabled={isOccupied}
                    className={`relative rounded-3xl p-5 border text-left flex flex-col justify-between h-40 transition-all ${
                      isOccupied
                        ? "bg-stone-900/40 border-stone-850 cursor-not-allowed opacity-80"
                        : "bg-stone-900/10 border-orange-500/10 hover:border-orange-500/30 hover:bg-stone-900/35 cursor-pointer shadow-lg hover:shadow-orange-500/5"
                    }`}
                  >
                    {/* Occupancy Indicator */}
                    <div className="flex items-center justify-between w-full">
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider rounded-md px-2 py-0.5 border ${
                          isOccupied
                            ? "bg-orange-500/10 text-orange-500 border-orange-500/20"
                            : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                        }`}
                      >
                        {isOccupied ? "Occupied" : "Available"}
                      </span>
                      <span className="text-[11px] text-stone-500 font-bold flex items-center gap-1">
                        <Users className="h-3.5 w-3.5 text-stone-600" />
                        {table.capacity} Seater
                      </span>
                    </div>

                    {/* Table ID */}
                    <div className="my-2">
                      <span className="text-[10px] text-stone-500 font-bold uppercase tracking-wider block">Dining Seating</span>
                      <span className="text-3xl font-extrabold text-white">Table {table.id}</span>
                    </div>

                    {/* CTA footer */}
                    <div className="w-full flex items-center justify-between mt-1 text-[11px] font-bold">
                      {isOccupied ? (
                        <span className="text-stone-600 italic">Diners Seated</span>
                      ) : (
                        <span className="text-orange-400 flex items-center gap-0.5">
                          Select Table <ChevronRight className="h-3.5 w-3.5" />
                        </span>
                      )}
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Waiting List UI */}
          <div className="space-y-6">
            <div className="p-6 rounded-3xl border border-stone-850 bg-stone-900/60 shadow-xl backdrop-blur-md">
              <h3 className="text-base font-bold text-stone-200 flex items-center gap-1.5 mb-2">
                <UserPlus className="h-5 w-5 text-orange-400" />
                Join Waiting List
              </h3>
              <p className="text-xs text-stone-500 leading-relaxed mb-4">
                Are all tables occupied? Join our digital waiting queue. We will reserve the next available table for your party.
              </p>

              {successMsg && (
                <div className="mb-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 text-xs text-emerald-400 leading-relaxed">
                  {successMsg}
                </div>
              )}

              <form onSubmit={handleAddWaiting} className="space-y-3">
                <div>
                  <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1">
                    Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Enter your name"
                    value={custName}
                    onChange={(e) => setCustName(e.target.value)}
                    className="w-full rounded-xl border border-stone-800 bg-stone-950 px-3.5 py-2 text-xs text-stone-200 focus:border-orange-500/50 focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1">
                    Phone (Optional)
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-2.5 h-3.5 w-3.5 text-stone-600" />
                    <input
                      type="tel"
                      placeholder="Enter mobile number"
                      value={custPhone}
                      onChange={(e) => setCustPhone(e.target.value)}
                      className="w-full rounded-xl border border-stone-800 bg-stone-950 pl-9 pr-3.5 py-2 text-xs text-stone-200 focus:border-orange-500/50 focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1">
                    Guests size
                  </label>
                  <select
                    value={custGuests}
                    onChange={(e) => setCustGuests(e.target.value)}
                    className="w-full rounded-xl border border-stone-800 bg-stone-950 px-3.5 py-2 text-xs text-stone-200 focus:border-orange-500/50 focus:outline-none transition-colors appearance-none"
                  >
                    <option value="1">1 Person</option>
                    <option value="2">2 People</option>
                    <option value="4">4 People</option>
                    <option value="6">6 People</option>
                    <option value="8">8+ People</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={submitLoading || !custName}
                  className="w-full rounded-xl bg-orange-600 hover:bg-orange-500 font-bold text-xs py-2.5 shadow-lg shadow-orange-500/10 flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50 text-white"
                >
                  {submitLoading ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Registering...</span>
                    </>
                  ) : (
                    <>
                      <UserPlus className="h-3.5 w-3.5" />
                      <span>Submit Queue Entry</span>
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Current Waiting Queue */}
            <div className="p-6 rounded-3xl border border-stone-850 bg-stone-900/30">
              <h3 className="text-xs font-bold text-stone-300 uppercase tracking-wider flex items-center gap-1.5 mb-3">
                <Clock className="h-4 w-4 text-amber-500" />
                Live Waitlist Queue ({waitingList.length})
              </h3>

              {waitingList.length === 0 ? (
                <p className="text-[11px] text-stone-600 italic">No customers currently waiting.</p>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {waitingList.map((item, index) => (
                    <div
                      key={item.id}
                      className="p-2.5 rounded-xl bg-stone-950/60 border border-stone-850 flex items-center justify-between text-xs"
                    >
                      <div>
                        <p className="font-bold text-stone-200">
                          {index + 1}. {item.name}
                        </p>
                        <p className="text-[10px] text-stone-500 flex items-center gap-0.5 mt-0.5">
                          <Users className="h-3 w-3" /> {item.guests} guests
                        </p>
                      </div>
                      <span className="text-[10px] font-bold text-orange-400 bg-orange-500/10 border border-orange-500/20 px-1.5 py-0.5 rounded-md">
                        Queue #{index + 1}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
