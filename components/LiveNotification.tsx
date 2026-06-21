"use client";

import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, Flame, CheckCircle, Info, DollarSign } from "lucide-react";

interface NotificationEvent {
  id: string;
  message: string;
  type: "order" | "served" | "bill" | "call";
  time: string;
}

const MOCK_EVENTS = [
  { message: "Table 4 ordered Special Chicken Biryani", type: "order" },
  { message: "Table 1 ordered Sweet Lassi (Chilled)", type: "order" },
  { message: "Table 9 requested assistance", type: "call" },
  { message: "Table 6 order Kaju Paneer is now Served", type: "served" },
  { message: "Table 2 requested the Bill", type: "bill" },
  { message: "Table 8 ordered Butter Naan & Mutton Curry", type: "order" },
  { message: "Table 11 requested a waiter", type: "call" },
  { message: "Table 3 marked order as Preparing", type: "served" },
  { message: "Table 12 completed dining and submitted a 5-star review!", type: "bill" },
];

export default function LiveNotification() {
  const [notification, setNotification] = useState<NotificationEvent | null>(null);

  useEffect(() => {
    const activeSeen = new Set<string>();
    let lastRealAlertTime = Date.now();

    // First fetch: silence existing alerts so they don't toast immediately on load
    const initializeSeenAlerts = async () => {
      try {
        const res = await fetch("/api/alerts");
        if (res.ok) {
          const data = await res.json();
          data.forEach((alert: any) => {
            activeSeen.add(alert.id);
          });
        }
      } catch (err) {
        console.error("Error initializing notifications:", err);
      }
    };

    initializeSeenAlerts();

    // Poll for new alerts
    const pollRealAlerts = async () => {
      try {
        const res = await fetch("/api/alerts");
        if (res.ok) {
          const alerts = await res.json();
          // Find any alert that we haven't seen yet
          const newAlert = alerts.find((alert: any) => !activeSeen.has(alert.id));
          if (newAlert) {
            activeSeen.add(newAlert.id);
            lastRealAlertTime = Date.now();
            
            // Format message beautifully based on alert requestType
            let message = `Table ${newAlert.tableNumber} requested assistance`;
            let type: NotificationEvent["type"] = "call";
            
            if (newAlert.requestType === "reminder") {
              message = `⚠️ Table ${newAlert.tableNumber}: Order Reminder sent to kitchen!`;
              type = "order";
            } else if (newAlert.requestType === "water") {
              message = `💧 Table ${newAlert.tableNumber} requested Water`;
              type = "call";
            } else if (newAlert.requestType === "bill") {
              message = `💵 Table ${newAlert.tableNumber} requested the Bill`;
              type = "bill";
            } else if (newAlert.requestType === "waiter") {
              message = `🛎️ Table ${newAlert.tableNumber} requested a Waiter`;
              type = "call";
            } else if (newAlert.requestType === "cleanup") {
              message = `🧹 Table ${newAlert.tableNumber} requested table Cleanup`;
              type = "call";
            }

            const event: NotificationEvent = {
              id: newAlert.id,
              message,
              type,
              time: "Just now",
            };
            setNotification(event);

            // Automatically hide after 6 seconds
            setTimeout(() => {
              setNotification(prev => prev?.id === event.id ? null : prev);
            }, 6000);
            
            return;
          }
        }
      } catch (err) {
        console.error("Error polling alerts:", err);
      }
    };

    // Run polling every 3.5 seconds
    const pollInterval = setInterval(pollRealAlerts, 3500);

    // Fallback Mock Event Dispatcher:
    // If no real alerts occur, show a mock notification once in a while to keep the interface lively
    const showMockNotification = () => {
      // Only show mock if we haven't seen a real alert recently (in the last 15s) and no notification is currently shown
      if (Date.now() - lastRealAlertTime > 15000 && !notification) {
        const randomEvent = MOCK_EVENTS[Math.floor(Math.random() * MOCK_EVENTS.length)];
        const event: NotificationEvent = {
          id: `mock-${Date.now()}`,
          message: randomEvent.message,
          type: randomEvent.type as any,
          time: "Just now",
        };
        setNotification(event);
        setTimeout(() => {
          setNotification(prev => prev?.id === event.id ? null : prev);
        }, 5000);
      }
    };

    const mockTimeout = setTimeout(showMockNotification, 12000);
    const mockInterval = setInterval(showMockNotification, 28000);

    return () => {
      clearInterval(pollInterval);
      clearTimeout(mockTimeout);
      clearInterval(mockInterval);
    };
  }, [notification]);

  const getIcon = (type: string) => {
    switch (type) {
      case "order":
        return <Flame className="h-5 w-5 text-orange-500 animate-pulse" />;
      case "served":
        return <CheckCircle className="h-5 w-5 text-emerald-500" />;
      case "bill":
        return <DollarSign className="h-5 w-5 text-amber-500" />;
      default:
        return <Bell className="h-5 w-5 text-blue-500" />;
    }
  };

  return (
    <div className="fixed bottom-20 right-4 z-[9999] max-w-sm w-full pointer-events-none md:bottom-6 md:right-6">
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="pointer-events-auto flex items-start gap-3 rounded-2xl border border-stone-880 bg-stone-900/95 p-4 shadow-2xl shadow-black/50 backdrop-blur-md"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-stone-950 border border-stone-850">
              {getIcon(notification.type)}
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                  Live Notification
                </span>
                <span className="text-[10px] text-stone-500">{notification.time}</span>
              </div>
              <p className="mt-1 text-xs font-semibold text-stone-100 leading-relaxed">
                {notification.message}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

