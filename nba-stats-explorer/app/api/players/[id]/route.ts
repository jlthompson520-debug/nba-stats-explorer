import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { PLAYER_SELECT } from "@/lib/queries";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { rows } = await pool.query(`${PLAYER_SELECT} AND p.player_id = $1`, [id]);
  if (rows.length === 0) {
    return NextResponse.json({ error: "Player not found" }, { status: 404 });
  }
  return NextResponse.json(rows[0]);
}
