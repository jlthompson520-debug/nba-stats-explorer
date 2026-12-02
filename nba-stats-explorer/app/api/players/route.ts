import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { PLAYER_SELECT } from "@/lib/queries";

const SORTS: Record<string, string> = {
  ppg: "ps.points_per_game",
  apg: "ps.assists_per_game",
  rpg: "ps.rebounds_per_game",
  name: "p.lname",
};

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const sortCol = SORTS[sp.get("sort") ?? ""] ?? SORTS.ppg;
  const dir = sp.get("order") === "asc" ? "ASC" : "DESC";

  const conditions: string[] = [];
  const values: (string | number)[] = [];

  const team = sp.get("team");
  if (team) {
    values.push(team.toUpperCase());
    conditions.push(`t.abbreviation = $${values.length}`);
  }

  const q = sp.get("q");
  if (q) {
    values.push(`%${q}%`);
    conditions.push(`(p.fname || ' ' || p.lname) ILIKE $${values.length}`);
  }

  const mins: [string, string][] = [
    ["minPpg", "ps.points_per_game"],
    ["minApg", "ps.assists_per_game"],
    ["minRpg", "ps.rebounds_per_game"],
  ];
  for (const [param, col] of mins) {
    const raw = sp.get(param);
    const v = Number(raw);
    if (raw && !Number.isNaN(v)) {
      values.push(v);
      conditions.push(`${col} >= $${values.length}`);
    }
  }

  const where = conditions.length ? " AND " + conditions.join(" AND ") : "";
  const sql = `${PLAYER_SELECT}${where} ORDER BY ${sortCol} ${dir}, p.lname ASC`;

  const { rows } = await pool.query(sql, values);
  return NextResponse.json(rows);
}
