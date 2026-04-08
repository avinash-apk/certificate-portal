import { NextResponse } from "next/server";
import { db } from "../../../db";
import { participants, events } from "../../../db/schema";
import { eq, and } from "drizzle-orm";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import fs from "fs/promises";
import path from "path";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get("email");
    const eventId = searchParams.get("eventId");

    if (!email || !eventId) {
      return NextResponse.json({ error: "Email and Event ID are required" }, { status: 400 });
    }
    const result = await db
      .select({
        participantName: participants.name,
        eventName: events.name,
      })
      .from(participants)
      .innerJoin(events, eq(participants.eventId, events.id))
      .where(and(eq(participants.email, email), eq(participants.eventId, eventId)))
      .limit(1);

    const data = result[0];

    if (!data) {
      return NextResponse.json({ error: "Participant not found for this event" }, { status: 404 });
    }
    const templatePath = path.join(process.cwd(), "public", "template.pdf");
    const templateBytes = await fs.readFile(templatePath);

    const pdfDoc = await PDFDocument.load(templateBytes);
    const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    
    const pages = pdfDoc.getPages();
    const firstPage = pages[0];
    const { width, height } = firstPage.getSize();

    const fontSize = 48;
    const textWidth = font.widthOfTextAtSize(data.participantName, fontSize);
    
    firstPage.drawText(data.participantName, {
      x: width / 2 - textWidth / 2, 
      y: height / 2, 
      size: fontSize,
      font: font,
      color: rgb(0.2, 0.2, 0.2), 
    });

    const pdfBytes = await pdfDoc.save();
    const safeName = data.participantName.replace(/[^a-zA-Z0-9]/g, "_");
    return new NextResponse(pdfBytes.buffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${safeName}_Certificate.pdf"`,
        "Content-Length": pdfBytes.length.toString(),
      },
    });

  } catch (error) {
    console.error("Certificate Generation Error:", error);
    return NextResponse.json(
      { error: "Failed to generate certificate" },
      { status: 500 }
    );
  }
}