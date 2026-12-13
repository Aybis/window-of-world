import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { userBookmarks } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const clientId = request.nextUrl.searchParams.get("clientId") ?? "default-learner";
  const realmSlug = request.nextUrl.searchParams.get("realmSlug");

  try {
    const db = getDb();
    if (!db) return NextResponse.json({ bookmarks: [], persisted: false });

    const whereClause = realmSlug
      ? and(eq(userBookmarks.clientId, clientId), eq(userBookmarks.realmSlug, realmSlug))
      : eq(userBookmarks.clientId, clientId);

    const rows = await db.select().from(userBookmarks).where(whereClause);
    return NextResponse.json({ bookmarks: rows, persisted: true });
  } catch {
    return NextResponse.json({ bookmarks: [], persisted: false });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      clientId?: string;
      realmSlug?: string;
      specimenSlug?: string;
    };
    const clientId = body.clientId?.trim() || "default-learner";
    const realmSlug = body.realmSlug?.trim();
    const specimenSlug = body.specimenSlug?.trim();
    if (!realmSlug || !specimenSlug) {
      return NextResponse.json({ error: "realmSlug and specimenSlug are required" }, { status: 400 });
    }

    const db = getDb();
    if (!db) return NextResponse.json({ saved: false, persisted: false });

    const [existing] = await db
      .select()
      .from(userBookmarks)
      .where(
        and(
          eq(userBookmarks.clientId, clientId),
          eq(userBookmarks.realmSlug, realmSlug),
          eq(userBookmarks.specimenSlug, specimenSlug),
        ),
      )
      .limit(1);

    if (existing) {
      await db.delete(userBookmarks).where(eq(userBookmarks.id, existing.id));
      return NextResponse.json({ saved: false, persisted: true });
    }

    await db.insert(userBookmarks).values({ clientId, realmSlug, specimenSlug });
    return NextResponse.json({ saved: true, persisted: true });
  } catch {
    return NextResponse.json({ saved: false, persisted: false }, { status: 500 });
  }
}
