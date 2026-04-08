import { NextResponse } from "next/server";
import { db } from "../../../db";
import { participants } from "../../../db/schema";
import { z } from "zod";


const participantSchema = z.object({
  eventId: z.string().uuid(),
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email"),
  participantId: z.string().optional(),
  scorePosition: z.string().optional(),
});

const batchSchema = z.array(participantSchema);

export async function POST(request: Request) {
  try {
    const body = await request.json();


    const parsed = batchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid data format", details: parsed.error.format() },
        { status: 400 }
      );
    }

    const dataToInsert = parsed.data;

    if (dataToInsert.length === 0) {
      return NextResponse.json({ message: "No data to insert" }, { status: 200 });
    }

    await db.insert(participants)
      .values(dataToInsert)
      .onConflictDoNothing({ 
        target: [participants.email, participants.eventId] 
      });

    return NextResponse.json(
      { message: `Successfully processed ${dataToInsert.length} participants.` },
      { status: 201 }
    );

  } catch (error) {
    console.error("Batch insert error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}