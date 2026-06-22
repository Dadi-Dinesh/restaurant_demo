import { NextResponse } from "next/server";
import { getDB, saveDB, Offer } from "@/lib/db";

export async function GET() {
  try {
    const db = await getDB();
    return NextResponse.json(db.offers);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch offers" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const newOffer = body as Offer;

    if (!newOffer.title || !newOffer.code) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const db = await getDB();
    const finalOffer: Offer = {
      ...newOffer,
      id: `offer-${Date.now()}`,
      active: newOffer.active !== undefined ? newOffer.active : true,
    };

    db.offers.push(finalOffer);
    await saveDB(db);

    return NextResponse.json(finalOffer, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to add offer" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const updatedOffer = body as Offer;

    if (!updatedOffer.id) {
      return NextResponse.json({ error: "Missing offer id" }, { status: 400 });
    }

    const db = await getDB();
    const offerIndex = db.offers.findIndex((o) => o.id === updatedOffer.id);

    if (offerIndex === -1) {
      return NextResponse.json({ error: "Offer not found" }, { status: 404 });
    }

    db.offers[offerIndex] = { ...db.offers[offerIndex], ...updatedOffer };
    await saveDB(db);

    return NextResponse.json(db.offers[offerIndex]);
  } catch (error) {
    return NextResponse.json({ error: "Failed to update offer" }, { status: 500 });
  }
}
