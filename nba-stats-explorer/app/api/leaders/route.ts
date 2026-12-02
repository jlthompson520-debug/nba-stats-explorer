import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { PLAYER_SELECT } from "@/lib/queries";

export async function GET() {
  const top = (col: string) =>
    pool.query(`${PLAYER_SELECT} ORDER BY ${col} DESC, p.lname ASC LIMIT 10`);

  const [points, assists, rebounds] = await Promise.all([
    top("ps.points_per_game"),
    top("ps.assists_per_game"),
    top("ps.rebounds_per_game"),
  ]);

  return NextResponse.json({
    points: points.rows,
    assists: assists.rows,
    rebounds: rebounds.rows,
  });
}
