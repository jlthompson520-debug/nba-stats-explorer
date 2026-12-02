export const PLAYER_SELECT = `
  SELECT p.player_id, p.fname, p.lname,
         p.fname || ' ' || p.lname AS name,
         t.team_id, t.abbreviation AS team,
         t.city || ' ' || t.name AS team_name,
         d.name AS division, d.conference, ps.season,
         ps.points_per_game::float   AS ppg,
         ps.assists_per_game::float  AS apg,
         ps.rebounds_per_game::float AS rpg
  FROM player_stat ps
  JOIN player p   ON p.player_id = ps.player_id
  JOIN team t     ON t.team_id = p.team_id
  JOIN division d ON d.division_id = t.division_id
  WHERE ps.season = '2025-26'`;
