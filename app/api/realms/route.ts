import { NextResponse } from "next/server";
import { getRealmsOverview } from "@/db/queries";

export const dynamic = "force-dynamic";

export async function GET() {
  const data = await getRealmsOverview();
  return NextResponse.json(data);
}
