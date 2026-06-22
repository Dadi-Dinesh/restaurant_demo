import { NextResponse } from "next/server";
import { getDB, saveDB, MenuItem } from "@/lib/db";

export async function GET() {
  try {
    const db = await getDB();
    return NextResponse.json(db.menu);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch menu" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const newItem = body as MenuItem;
    
    if (!newItem.name || !newItem.price || !newItem.category) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const db = await getDB();
    const generatedId = `m-${Date.now()}`;
    const finalizedItem: MenuItem = {
      ...newItem,
      id: generatedId,
      rating: newItem.rating || 5.0,
      available: newItem.available !== undefined ? newItem.available : true,
    };

    db.menu.push(finalizedItem);
    await saveDB(db);

    return NextResponse.json(finalizedItem, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to add menu item" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const updatedItem = body as MenuItem;

    if (!updatedItem.id) {
      return NextResponse.json({ error: "Missing menu item id" }, { status: 400 });
    }

    const db = await getDB();
    const itemIndex = db.menu.findIndex((m) => m.id === updatedItem.id);

    if (itemIndex === -1) {
      return NextResponse.json({ error: "Menu item not found" }, { status: 404 });
    }

    db.menu[itemIndex] = { ...db.menu[itemIndex], ...updatedItem };
    await saveDB(db);

    return NextResponse.json(db.menu[itemIndex]);
  } catch (error) {
    return NextResponse.json({ error: "Failed to update menu item" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Missing menu item id" }, { status: 400 });
    }

    const db = await getDB();
    const filteredMenu = db.menu.filter((m) => m.id !== id);

    if (filteredMenu.length === db.menu.length) {
      return NextResponse.json({ error: "Menu item not found" }, { status: 404 });
    }

    db.menu = filteredMenu;
    await saveDB(db);

    return NextResponse.json({ message: "Menu item deleted successfully" });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete menu item" }, { status: 500 });
  }
}
