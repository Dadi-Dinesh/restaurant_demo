import { NextResponse } from "next/server";
import { getDB, saveDB, Feedback } from "@/lib/db";

export async function GET() {
  try {
    const db = await getDB();
    return NextResponse.json(db.feedback);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch feedback" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { orderId, tableNumber, overallRating, comments, dishRatings } = body as {
      orderId?: string;
      tableNumber: number;
      overallRating: number;
      comments?: string;
      dishRatings: { [dishId: string]: number };
    };

    if (!tableNumber || !overallRating) {
      return NextResponse.json({ error: "Missing rating parameters" }, { status: 400 });
    }

    const db = await getDB();
    const newFeedback: Feedback = {
      id: `f-${Date.now()}`,
      orderId,
      tableNumber,
      overallRating,
      comments: comments || "",
      dishRatings: dishRatings || {},
      createdAt: new Date().toISOString(),
    };

    db.feedback.push(newFeedback);

    // Dynamic Dish Rating Recalculation
    if (dishRatings && Object.keys(dishRatings).length > 0) {
      Object.keys(dishRatings).forEach((dishId) => {
        // Collect all ratings for this dish across all feedbacks
        const ratingsForThisDish: number[] = [];
        db.feedback.forEach((f) => {
          if (f.dishRatings && f.dishRatings[dishId] !== undefined) {
            ratingsForThisDish.push(f.dishRatings[dishId]);
          }
        });

        if (ratingsForThisDish.length > 0) {
          const totalRating = ratingsForThisDish.reduce((sum, r) => sum + r, 0);
          const averageRating = totalRating / ratingsForThisDish.length;
          // Clamp to 1 decimal place
          const roundedRating = Math.round(averageRating * 10) / 10;

          // Update menu item
          const menuIndex = db.menu.findIndex((m) => m.id === dishId);
          if (menuIndex !== -1) {
            db.menu[menuIndex].rating = roundedRating;
          }
        }
      });
    }

    await saveDB(db);
    return NextResponse.json(newFeedback, { status: 201 });
  } catch (error) {
    console.error("Feedback creation failed:", error);
    return NextResponse.json({ error: "Failed to submit feedback" }, { status: 500 });
  }
}
