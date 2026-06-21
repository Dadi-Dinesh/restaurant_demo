import { NextResponse } from "next/server";
import { getDB, saveDB, Order, OrderItem } from "@/lib/db";

export async function GET() {
  try {
    const db = getDB();
    return NextResponse.json(db.orders);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { tableNumber, items, notes, orderType } = body as {
      tableNumber: number;
      items: { id: string; name: string; price: number; quantity: number; isVeg: boolean }[];
      notes?: string;
      orderType?: "dine_in" | "takeaway";
    };

    const isTakeaway = orderType === "takeaway";

    if ((!isTakeaway && !tableNumber) || !items || items.length === 0) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const db = getDB();
    let tableIndex = -1;

    if (!isTakeaway) {
      // Verify table exists
      tableIndex = db.tables.findIndex((t) => t.id === tableNumber);
      if (tableIndex === -1) {
        return NextResponse.json({ error: "Invalid table number" }, { status: 400 });
      }
    }

    // If there is an active order on this table (dine-in only), append items to it instead of creating a new order
    if (!isTakeaway && tableIndex !== -1) {
      const existingOrderId = db.tables[tableIndex].currentOrder;
      if (existingOrderId) {
        const orderIndex = db.orders.findIndex((o) => o.id === existingOrderId);
        if (orderIndex !== -1) {
          const existingOrder = db.orders[orderIndex];
          
          // Merge items: add quantity if item exists, else push new item
          items.forEach((newItem) => {
            const itemIndex = existingOrder.items.findIndex((item) => item.id === newItem.id);
            if (itemIndex !== -1) {
              existingOrder.items[itemIndex].quantity += newItem.quantity;
              existingOrder.items[itemIndex].status = "received"; // Reset to received for cooking
            } else {
              existingOrder.items.push({
                id: newItem.id,
                name: newItem.name,
                price: newItem.price,
                quantity: newItem.quantity,
                isVeg: newItem.isVeg,
                status: "received",
              });
            }
          });

          // Recalculate Totals
          const subtotal = existingOrder.items.reduce((acc, item) => acc + item.price * item.quantity, 0);
          const cgst = Math.round(subtotal * 0.05 * 100) / 100;
          const sgst = Math.round(subtotal * 0.05 * 100) / 100;
          const grandTotal = subtotal + cgst + sgst;

          existingOrder.subtotal = subtotal;
          existingOrder.cgst = cgst;
          existingOrder.sgst = sgst;
          existingOrder.grandTotal = grandTotal;
          
          // Reset status to received so kitchen/staff terminal shows new cooking ticket
          existingOrder.status = "received";
          
          // Append notes if any
          if (notes) {
            existingOrder.notes = existingOrder.notes 
              ? `${existingOrder.notes} | New: ${notes}` 
              : notes;
          }
          
          existingOrder.updatedAt = new Date().toISOString();

          // Ensure table matches order details
          db.tables[tableIndex].status = "occupied";
          db.tables[tableIndex].currentOrder = existingOrderId;

          saveDB(db);
          return NextResponse.json(existingOrder, { status: 200 });
        }
      }
    }

    // Calculate Totals (for a brand new order)
    const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
    const cgst = Math.round(subtotal * 0.05 * 100) / 100;
    const sgst = Math.round(subtotal * 0.05 * 100) / 100;
    const grandTotal = subtotal + cgst + sgst;

    const orderId = `ord-${Date.now()}`;
    const newOrder: Order = {
      id: orderId,
      tableNumber: isTakeaway ? 0 : tableNumber,
      orderType: isTakeaway ? "takeaway" : "dine_in",
      items: items.map((item) => ({
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        isVeg: item.isVeg,
        status: "received",
      })),
      subtotal,
      cgst,
      sgst,
      grandTotal,
      status: "received",
      notes,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    db.orders.push(newOrder);

    if (!isTakeaway && tableIndex !== -1) {
      // Update Table status to occupied
      db.tables[tableIndex].status = "occupied";
      db.tables[tableIndex].currentOrder = orderId;
      if (!db.tables[tableIndex].occupiedSince) {
        db.tables[tableIndex].occupiedSince = new Date().toISOString();
      }
      if (!db.tables[tableIndex].assignedWaiter) {
        const waiters = ["Ramesh Kumar", "Suresh Singh", "Karan Dev", "Anil Sharma"];
        db.tables[tableIndex].assignedWaiter = waiters[Math.floor(Math.random() * waiters.length)];
      }
    }

    saveDB(db);

    return NextResponse.json(newOrder, { status: 201 });
  } catch (error) {
    console.error("Order creation failed:", error);
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
  }
}
