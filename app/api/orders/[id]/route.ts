import { NextResponse } from "next/server";
import { getDB, saveDB, Order } from "@/lib/db";

// Helper to recalculate order totals
function recalculateOrderTotals(order: Order): void {
  const activeItems = order.items.filter((item) => item.status !== "cancelled");
  const subtotal = activeItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const cgst = Math.round(subtotal * 0.05 * 100) / 100;
  const sgst = Math.round(subtotal * 0.05 * 100) / 100;
  const grandTotal = subtotal + cgst + sgst;

  order.subtotal = subtotal;
  order.cgst = cgst;
  order.sgst = sgst;
  order.grandTotal = grandTotal;
}

// Helper to derive order overall status from items
function updateOrderStatus(order: Order): void {
  const activeItems = order.items.filter((item) => item.status !== "cancelled");
  if (activeItems.length === 0) {
    order.status = "served"; // complete order
    return;
  }

  const statuses = activeItems.map((item) => item.status);
  if (statuses.includes("received")) {
    order.status = "received";
  } else if (statuses.includes("preparing") || statuses.includes("cancel_requested")) {
    order.status = "preparing";
  } else if (statuses.includes("ready")) {
    order.status = "ready";
  } else {
    order.status = "served";
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { status, action, tableNumber, itemId, itemStatus } = body as {
      status?: "received" | "preparing" | "ready" | "served";
      action?: "done_dining" | "cancel_item" | "approve_cancel" | "reject_cancel" | "update_item_status";
      tableNumber?: number;
      itemId?: string;
      itemStatus?: "preparing" | "ready" | "served";
    };

    const db = getDB();

    // Check if the request is to release the table (Done Dining)
    if (action === "done_dining") {
      const targetTable = tableNumber;
      
      // Look up the order to see if it is a takeaway
      const order = db.orders.find((o) => o.id === id);
      const isTakeaway = order?.orderType === "takeaway" || targetTable === 0;

      if (!isTakeaway) {
        if (!targetTable) {
          return NextResponse.json({ error: "Missing tableNumber for checkout" }, { status: 400 });
        }

        const tableIndex = db.tables.findIndex((t) => t.id === targetTable);
        if (tableIndex !== -1) {
          db.tables[tableIndex].status = "available";
          db.tables[tableIndex].currentOrder = undefined;
          db.tables[tableIndex].occupiedSince = undefined;
          db.tables[tableIndex].assignedWaiter = undefined;
        }

        // Also clean up any duplicate bindings in other tables just in case
        db.tables.forEach((t) => {
          if (t.currentOrder === id) {
            t.status = "available";
            t.currentOrder = undefined;
            t.occupiedSince = undefined;
            t.assignedWaiter = undefined;
          }
        });
      }

      saveDB(db);
      return NextResponse.json({ message: "Checkout completed successfully." });
    }

    const orderIndex = db.orders.findIndex((o) => o.id === id);
    if (orderIndex === -1) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const order = db.orders[orderIndex];

    // Handle Item-level actions
    if (action === "cancel_item") {
      if (!itemId) {
        return NextResponse.json({ error: "Missing itemId for cancellation" }, { status: 400 });
      }
      const itemIndex = order.items.findIndex((i) => i.id === itemId);
      if (itemIndex === -1) {
        return NextResponse.json({ error: "Item not found in order" }, { status: 404 });
      }

      const item = order.items[itemIndex];
      
      // Direct Cancellation for received items
      if (item.status === "received") {
        item.status = "cancelled";
        recalculateOrderTotals(order);
        updateOrderStatus(order);
        saveDB(db);
        return NextResponse.json({ order, cancelledDirectly: true, message: "Item cancelled directly." });
      }
      
      // Mediate cancellation request for preparing items
      if (item.status === "preparing") {
        item.status = "cancel_requested";
        
        const cancelAlert = {
          id: `alert-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`,
          tableNumber: order.tableNumber,
          requestType: "cancel_request" as const,
          notes: `Cancel requested: ${item.quantity}x ${item.name} on Table ${order.tableNumber}`,
          orderId: order.id,
          itemId: item.id,
          time: new Date().toISOString(),
          resolved: false,
        };
        
        if (!db.alerts) db.alerts = [];
        db.alerts.push(cancelAlert);
        
        updateOrderStatus(order);
        saveDB(db);
        return NextResponse.json({ order, cancelledDirectly: false, message: "Cancellation request sent to waiter." });
      }

      return NextResponse.json(
        { error: "Item is already ready, served, or cancelled." },
        { status: 400 }
      );
    }

    if (action === "approve_cancel") {
      if (!itemId) {
        return NextResponse.json({ error: "Missing itemId" }, { status: 400 });
      }
      const itemIndex = order.items.findIndex((i) => i.id === itemId);
      if (itemIndex === -1) {
        return NextResponse.json({ error: "Item not found" }, { status: 404 });
      }

      order.items[itemIndex].status = "cancelled";
      recalculateOrderTotals(order);
      updateOrderStatus(order);

      // Resolve the alert
      if (db.alerts) {
        const alertIndex = db.alerts.findIndex(
          (a) => a.orderId === order.id && a.itemId === itemId && a.requestType === "cancel_request" && !a.resolved
        );
        if (alertIndex !== -1) {
          db.alerts[alertIndex].resolved = true;
        }
      }

      saveDB(db);
      return NextResponse.json(order);
    }

    if (action === "reject_cancel") {
      if (!itemId) {
        return NextResponse.json({ error: "Missing itemId" }, { status: 400 });
      }
      const itemIndex = order.items.findIndex((i) => i.id === itemId);
      if (itemIndex === -1) {
        return NextResponse.json({ error: "Item not found" }, { status: 404 });
      }

      // Revert back to preparing
      order.items[itemIndex].status = "preparing";
      updateOrderStatus(order);

      // Resolve the alert
      if (db.alerts) {
        const alertIndex = db.alerts.findIndex(
          (a) => a.orderId === order.id && a.itemId === itemId && a.requestType === "cancel_request" && !a.resolved
        );
        if (alertIndex !== -1) {
          db.alerts[alertIndex].resolved = true;
        }
      }

      saveDB(db);
      return NextResponse.json(order);
    }

    if (action === "update_item_status") {
      if (!itemId || !itemStatus) {
        return NextResponse.json({ error: "Missing itemId or itemStatus" }, { status: 400 });
      }
      const itemIndex = order.items.findIndex((i) => i.id === itemId);
      if (itemIndex === -1) {
        return NextResponse.json({ error: "Item not found" }, { status: 404 });
      }

      order.items[itemIndex].status = itemStatus;
      updateOrderStatus(order);
      saveDB(db);
      return NextResponse.json(order);
    }

    // Default: update entire order status
    if (status) {
      order.status = status;
      order.updatedAt = new Date().toISOString();

      // Cascade overall status update to items
      order.items.forEach((item) => {
        if (item.status !== "cancelled" && item.status !== "cancel_requested") {
          item.status = status;
        }
      });

      const tableIndex = db.tables.findIndex((t) => t.id === order.tableNumber);
      if (tableIndex !== -1) {
        db.tables[tableIndex].status = "occupied";
        db.tables[tableIndex].currentOrder = id;
      }
    }

    saveDB(db);
    return NextResponse.json(order);
  } catch (error) {
    console.error("Order status update failed:", error);
    return NextResponse.json({ error: "Failed to update order" }, { status: 500 });
  }
}
