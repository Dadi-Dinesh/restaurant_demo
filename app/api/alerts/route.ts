import { NextResponse } from "next/server";
import { getDB, saveDB, ServiceAlert } from "@/lib/db";

export async function GET() {
  try {
    const db = await getDB();
    // Return only active (unresolved) alerts
    const activeAlerts = (db.alerts || []).filter((alert) => !alert.resolved);
    return NextResponse.json(activeAlerts);
  } catch (error) {
    console.error("Failed to fetch alerts:", error);
    return NextResponse.json({ error: "Failed to fetch alerts" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { tableNumber, requestType, notes, orderId } = body as {
      tableNumber: number;
      requestType: "water" | "waiter" | "bill" | "cleanup" | "reminder";
      notes?: string;
      orderId?: string;
    };

    if (!tableNumber || !requestType) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const db = await getDB();

    // Verify table exists
    const tableIndex = db.tables.findIndex((t) => t.id === tableNumber);
    if (tableIndex === -1) {
      return NextResponse.json({ error: "Invalid table number" }, { status: 400 });
    }

    // Create the alert
    const newAlert: ServiceAlert = {
      id: `alert-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`,
      tableNumber,
      requestType,
      notes,
      orderId,
      time: new Date().toISOString(),
      resolved: false,
    };

    if (!db.alerts) {
      db.alerts = [];
    }
    db.alerts.push(newAlert);

    // If it's an order reminder, update the corresponding order
    if (requestType === "reminder" && orderId) {
      const orderIndex = db.orders.findIndex((o) => o.id === orderId);
      if (orderIndex !== -1) {
        const order = db.orders[orderIndex];
        order.reminderCount = (order.reminderCount || 0) + 1;
        order.lastRemindedAt = newAlert.time;
        order.updatedAt = newAlert.time;
      }
    }

    await saveDB(db);

    return NextResponse.json(newAlert, { status: 201 });
  } catch (error) {
    console.error("Failed to create alert:", error);
    return NextResponse.json({ error: "Failed to create alert" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { id, resolved } = body as {
      id: string;
      resolved?: boolean;
    };

    if (!id) {
      return NextResponse.json({ error: "Missing alert ID" }, { status: 400 });
    }

    const db = await getDB();
    if (!db.alerts) {
      db.alerts = [];
    }

    const alertIndex = db.alerts.findIndex((a) => a.id === id);
    if (alertIndex === -1) {
      return NextResponse.json({ error: "Alert not found" }, { status: 404 });
    }

    // Update the alert
    if (resolved !== undefined) {
      db.alerts[alertIndex].resolved = resolved;
    } else {
      // Default action is to resolve
      db.alerts[alertIndex].resolved = true;
    }

    await saveDB(db);

    return NextResponse.json(db.alerts[alertIndex]);
  } catch (error) {
    console.error("Failed to update alert:", error);
    return NextResponse.json({ error: "Failed to update alert" }, { status: 500 });
  }
}
