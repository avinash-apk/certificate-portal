import { NextResponse } from "next/server";
import { db } from "../../../../db";
import { participants, events } from "../../../../db/schema";
import { eq } from "drizzle-orm";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get("email");

    if (!email) {
      return NextResponse.json({ error: "Email parameter is required" }, { status: 400 });
    }

    const result = await db
      .select({
        participantName: participants.name,
        email: participants.email,
        eventId: events.id,
        eventName: events.name,
        eventDate: events.date,
      })
      .from(participants)
      .innerJoin(events, eq(participants.eventId, events.id))
      .where(eq(participants.email, email));

    return NextResponse.json({ results: result }, { status: 200 });
  } catch (error) {
    console.error("Search Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}