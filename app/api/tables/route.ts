import { NextResponse } from "next/server";
import { getDB, saveDB, Table, WaitingCustomer } from "@/lib/db";

export async function GET() {
  try {
    const db = await getDB();
    return NextResponse.json({
      tables: db.tables,
      waitingList: db.waitingList,
    });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch table data" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { action, id, status, customerName, phone, guests, waitingId } = body as {
      action?: "update_table" | "add_waiting" | "remove_waiting" | "assign_waiting";
      id?: number;
      status?: "available" | "occupied";
      customerName?: string;
      phone?: string;
      guests?: number;
      waitingId?: string;
    };

    const db = await getDB();

    if (action === "add_waiting") {
      if (!customerName || !guests) {
        return NextResponse.json({ error: "Missing customer details" }, { status: 400 });
      }
      const newWaiting: WaitingCustomer = {
        id: `wait-${Date.now()}`,
        name: customerName,
        phone: phone || "",
        guests,
        createdAt: new Date().toISOString(),
      };
      db.waitingList.push(newWaiting);
      await saveDB(db);
      return NextResponse.json(db.waitingList, { status: 201 });
    }

    if (action === "remove_waiting") {
      if (!waitingId) {
        return NextResponse.json({ error: "Missing waitingId" }, { status: 400 });
      }
      db.waitingList = db.waitingList.filter((w) => w.id !== waitingId);
      await saveDB(db);
      return NextResponse.json(db.waitingList);
    }

    if (action === "assign_waiting") {
      if (!id || !waitingId) {
        return NextResponse.json({ error: "Missing table id or waitingId" }, { status: 400 });
      }
      const tableIndex = db.tables.findIndex((t) => t.id === id);
      const waitingIndex = db.waitingList.findIndex((w) => w.id === waitingId);

      if (tableIndex === -1 || waitingIndex === -1) {
        return NextResponse.json({ error: "Table or waiting entry not found" }, { status: 404 });
      }

      const guest = db.waitingList[waitingIndex];

      // Mark table occupied
      db.tables[tableIndex].status = "occupied";
      db.tables[tableIndex].occupiedSince = new Date().toISOString();
      const waiters = ["Ramesh Kumar", "Suresh Singh", "Karan Dev", "Anil Sharma"];
      db.tables[tableIndex].assignedWaiter = waiters[Math.floor(Math.random() * waiters.length)];

      // Remove from waiting list
      db.waitingList.splice(waitingIndex, 1);
      
      await saveDB(db);
      return NextResponse.json({ tables: db.tables, waitingList: db.waitingList });
    }

    // Default: update table state
    if (id !== undefined) {
      const tableIndex = db.tables.findIndex((t) => t.id === id);
      if (tableIndex === -1) {
        return NextResponse.json({ error: "Table not found" }, { status: 404 });
      }

      if (status === "available") {
        db.tables[tableIndex].status = "available";
        db.tables[tableIndex].currentOrder = undefined;
        db.tables[tableIndex].occupiedSince = undefined;
        db.tables[tableIndex].assignedWaiter = undefined;
      } else if (status === "occupied") {
        db.tables[tableIndex].status = "occupied";
        db.tables[tableIndex].occupiedSince = db.tables[tableIndex].occupiedSince || new Date().toISOString();
        if (!db.tables[tableIndex].assignedWaiter) {
          const waiters = ["Ramesh Kumar", "Suresh Singh", "Karan Dev", "Anil Sharma"];
          db.tables[tableIndex].assignedWaiter = waiters[Math.floor(Math.random() * waiters.length)];
        }
      }

      await saveDB(db);
      return NextResponse.json(db.tables[tableIndex]);
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error) {
    console.error("Table action failed:", error);
    return NextResponse.json({ error: "Failed to handle table action" }, { status: 500 });
  }
}
