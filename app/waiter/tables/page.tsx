"use client";

import { useState, useEffect } from "react";
import { Grid3X3, Users, Clock, Loader2, ArrowRight, UserCheck, LogOut, Trash2, ShieldAlert } from "lucide-react";
import { Table, WaitingCustomer } from "@/lib/db";

export default function WaiterTablesPage() {
  const [tables, setTables] = useState<Table[]>([]);
  const [waitingList, setWaitingList] = useState<WaitingCustomer[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTables = async () => {
    try {
      const res = await fetch("/api/tables");
      if (res.ok) {
        const data = await res.json();
        setTables(data.tables || []);
        setWaitingList(data.waitingList || []);
      }
    } catch (err) {
      console.error("Failed to load waiter tables:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTables();
    // Poll table updates every 5 seconds
    const interval = setInterval(fetchTables, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleReleaseTable = async (tableId: number) => {
    try {
      const res = await fetch("/api/tables", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: tableId, status: "available" }),
      });

      if (res.ok) {
        setTables((prev) =>
          prev.map((t) =>
            t.id === tableId
              ? { ...t, status: "available", occupiedSince: undefined, currentOrder: undefined, assignedWaiter: undefined }
              : t
          )
        );
      }
    } catch (err) {
      console.error("Failed to release table:", err);
    }
  };

  const handleAssignWaiting = async (tableId: number, waitingId: string) => {
    try {
      const res = await fetch("/api/tables", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "assign_waiting",
          id: tableId,
          waitingId,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setTables(data.tables);
        setWaitingList(data.waitingList);
      }
    } catch (err) {
      console.error("Failed to assign waiting customer:", err);
    }
  };

  const handleRemoveWaiting = async (waitingId: string) => {
    try {
      const res = await fetch("/api/tables", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "remove_waiting",
          waitingId,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setWaitingList(data);
      }
    } catch (err) {
      console.error("Failed to remove waiting item:", err);
    }
  };

  const getOccupiedTime = (ISOstring?: string) => {
    if (!ISOstring) return "";
    const diffMs = Date.now() - new Date(ISOstring).getTime();
    const mins = Math.floor(diffMs / 60000);
    if (mins < 1) return "Just seated";
    return `${mins} mins seated`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <span className="text-[10px] font-extrabold uppercase tracking-widest text-orange-500">Floor Controller</span>
        <h1 className="text-2xl font-black text-white mt-1">Table Seating Layout</h1>
        <p className="text-xs text-stone-500 mt-0.5">Control live occupancy, dispatch waiters, and host waiting lists.</p>
      </div>

      {loading ? (
        <div className="flex h-64 flex-col items-center justify-center gap-3">
          <Loader2 className="h-8 w-8 text-orange-500 animate-spin" />
          <span className="text-xs text-stone-500 font-bold uppercase tracking-wider">Syncing seating maps...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Seating plan layout */}
          <div className="lg:col-span-2 space-y-4">
            <h2 className="text-sm font-bold text-stone-300 uppercase tracking-widest flex items-center gap-1.5 pb-2 border-b border-stone-900">
              <Grid3X3 className="h-4.5 w-4.5 text-orange-400" /> Dynamic Tables Board
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {tables.map((table) => {
                const isOccupied = table.status === "occupied";
                
                return (
                  <div
                    key={table.id}
                    className={`p-5 rounded-3xl border flex flex-col justify-between min-h-[160px] ${
                      isOccupied
                        ? "bg-orange-500/[0.02] border-orange-500/20 text-stone-300"
                        : "bg-stone-900/10 border-stone-900 text-stone-400 hover:border-stone-800 transition-colors"
                    }`}
                  >
                    {/* Top Row: Table header */}
                    <div className="flex justify-between items-center w-full">
                      <div className="flex items-center gap-2">
                        <span className="text-base font-black text-white">Table {table.id}</span>
                        <span
                          className={`text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md border ${
                            isOccupied
                              ? "bg-orange-500/10 text-orange-400 border-orange-500/20"
                              : "bg-stone-950 text-stone-500 border-stone-850"
                          }`}
                        >
                          {isOccupied ? "Occupied" : "Free"}
                        </span>
                      </div>
                      <span className="text-[10px] text-stone-500 font-bold flex items-center gap-1">
                        <Users className="h-3.5 w-3.5" /> {table.capacity} Seats
                      </span>
                    </div>

                    {/* Middle Row: Occupied details or Assign Queue */}
                    <div className="my-3 text-xs">
                      {isOccupied ? (
                        <div className="space-y-1 bg-stone-950/40 p-2.5 rounded-xl border border-stone-850/50">
                          <p className="flex justify-between">
                            <span className="text-stone-550 font-medium">Waiter:</span>
                            <span className="font-bold text-stone-300">{table.assignedWaiter || "Not Assigned"}</span>
                          </p>
                          <p className="flex justify-between items-center text-[10px]">
                            <span className="text-stone-550 font-medium flex items-center gap-0.5">
                              <Clock className="h-3 w-3" /> Duration:
                            </span>
                            <span className="text-orange-400 font-bold">{getOccupiedTime(table.occupiedSince)}</span>
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <span className="text-[9px] text-stone-650 font-bold uppercase tracking-wider block">Quick Host Seating</span>
                          {waitingList.length === 0 ? (
                            <p className="text-[10px] text-stone-600 italic">No customers waiting currently</p>
                          ) : (
                            <div className="flex flex-col min-[380px]:flex-row gap-2">
                              <select
                                id={`assign-select-${table.id}`}
                                className="flex-1 w-full rounded-lg border border-stone-850 bg-stone-950 text-[10px] text-stone-350 px-2 py-1.5 focus:outline-none"
                              >
                                {waitingList.map((w) => (
                                  <option key={w.id} value={w.id}>
                                    {w.name} ({w.guests} guests)
                                  </option>
                                ))}
                              </select>
                              <button
                                onClick={() => {
                                  const selectEl = document.getElementById(`assign-select-${table.id}`) as HTMLSelectElement;
                                  if (selectEl && selectEl.value) {
                                    handleAssignWaiting(table.id, selectEl.value);
                                  }
                                }}
                                className="rounded-lg bg-orange-600/10 hover:bg-orange-600 text-orange-400 hover:text-white font-extrabold text-[9px] px-3 py-1.5 flex items-center justify-center gap-1 transition-all shrink-0 w-full min-[380px]:w-auto"
                              >
                                <UserCheck className="h-3.5 w-3.5" /> Seat Table
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Bottom Row: Actions */}
                    <div className="w-full flex justify-end mt-1 border-t border-stone-850/20 pt-2">
                      {isOccupied && (
                        <button
                          onClick={() => handleReleaseTable(table.id)}
                          className="rounded-xl bg-orange-500/10 hover:bg-orange-600 text-orange-400 hover:text-white font-bold text-[10px] px-3.5 py-1.5 flex items-center gap-1 transition-all"
                        >
                          <LogOut className="h-3 w-3" /> Release Table
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Waitlist Log queue */}
          <div className="space-y-4">
            <h2 className="text-sm font-bold text-stone-300 uppercase tracking-widest flex items-center gap-1.5 pb-2 border-b border-stone-900">
              <Clock className="h-4.5 w-4.5 text-amber-500" /> Seating Waitlist
            </h2>

            <div className="p-5 rounded-3xl border border-stone-900 bg-stone-900/20 space-y-3">
              <p className="text-[10px] text-stone-500 leading-relaxed">
                Review waiting parties. To seat them, choose an available table with sufficient seats and assign.
              </p>

              <div className="space-y-2.5 max-h-[480px] overflow-y-auto pr-1">
                {waitingList.length === 0 ? (
                  <div className="py-8 text-center text-stone-600 text-[10px] italic">
                    No customers on waitlist
                  </div>
                ) : (
                  waitingList.map((w, index) => (
                    <div
                      key={w.id}
                      className="p-3.5 rounded-2xl bg-stone-950 border border-stone-900/60 flex items-start justify-between gap-3 text-xs"
                    >
                      <div>
                        <span className="inline-block text-[9px] font-extrabold bg-stone-900 border border-stone-850 text-amber-500 px-1.5 py-0.5 rounded mb-1">
                          Queue #{index + 1}
                        </span>
                        <h4 className="font-bold text-stone-200">{w.name}</h4>
                        {w.phone && <p className="text-[10px] text-stone-500 mt-0.5">Ph: {w.phone}</p>}
                        <p className="text-[10px] text-stone-500 flex items-center gap-0.5 mt-1 font-medium">
                          <Users className="h-3 w-3 text-stone-600" /> {w.guests} Guests
                        </p>
                      </div>

                      <button
                        onClick={() => handleRemoveWaiting(w.id)}
                        className="p-1.5 text-stone-600 hover:text-red-500 rounded-lg hover:bg-stone-900 transition-colors"
                        title="Remove from queue"
                      >
                        <Trash2 className="h-4.5 w-4.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
