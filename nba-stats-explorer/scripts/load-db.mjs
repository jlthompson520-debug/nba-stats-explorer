import fs from "node:fs";
import pg from "pg";

const client = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

await client.connect();
await client.query(fs.readFileSync("sql/schema.sql", "utf8"));
await client.query(fs.readFileSync("sql/load_data.sql", "utf8"));

for (const t of ["Division", "Team", "Player", "Player_Stat"]) {
  const { rows } = await client.query(`SELECT COUNT(*) FROM ${t}`);
  console.log(t, rows[0].count);
}
await client.end();