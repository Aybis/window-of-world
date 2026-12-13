import { NextRequest, NextResponse } from "next/server";
import { and, eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { userNotes } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const clientId = request.nextUrl.searchParams.get("clientId") ?? "default-learner";
  const realmSlug = request.nextUrl.searchParams.get("realmSlug");

  try {
    const db = getDb();
    if (!db) return NextResponse.json({ notes: [], persisted: false });

    const whereClause = realmSlug
      ? and(eq(userNotes.clientId, clientId), eq(userNotes.realmSlug, realmSlug))
      : eq(userNotes.clientId, clientId);

    const rows = await db.select().from(userNotes).where(whereClause);
    return NextResponse.json({ notes: rows, persisted: true });
  } catch {
    return NextResponse.json({ notes: [], persisted: false });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      clientId?: string;
      realmSlug?: string;
      specimenSlug?: string;
      content?: string;
    };
    const clientId = body.clientId?.trim() || "default-learner";
    const realmSlug = body.realmSlug?.trim();
    const specimenSlug = body.specimenSlug?.trim();
    const content = body.content ?? "";

    if (!realmSlug || !specimenSlug) {
      return NextResponse.json({ error: "realmSlug and specimenSlug are required" }, { status: 400 });
    }

    const db = getDb();
    if (!db) return NextResponse.json({ persisted: false });

    await db
      .insert(userNotes)
      .values({ clientId, realmSlug, specimenSlug, content })
      .onConflictDoUpdate({
        target: [userNotes.clientId, userNotes.realmSlug, userNotes.specimenSlug],
        set: {
          content: sql`excluded.content`,
          updatedAt: sql`now()`,
        },
      });

    return NextResponse.json({ persisted: true });
  } catch {
    return NextResponse.json({ persisted: false }, { status: 500 });
  }
}
