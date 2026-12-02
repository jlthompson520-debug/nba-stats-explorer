import { NextResponse } from "next/server";
import { pool } from "@/lib/db";

export async function GET() {
  const { rows } = await pool.query(`
    SELECT d.division_id, d.name AS division, d.conference,
           t.team_id, t.city, t.name, t.abbreviation
    FROM team t
    JOIN division d ON d.division_id = t.division_id
    ORDER BY d.conference, d.name, t.city`);
  return NextResponse.json(rows);
}
