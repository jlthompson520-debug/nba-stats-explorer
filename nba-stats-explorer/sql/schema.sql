DROP TABLE IF EXISTS Player_Stat;
DROP TABLE IF EXISTS Player;
DROP TABLE IF EXISTS Team;
DROP TABLE IF EXISTS Division;

CREATE TABLE Division (
  division_id INTEGER PRIMARY KEY,
  name        VARCHAR(20) NOT NULL UNIQUE,
  conference  VARCHAR(10) NOT NULL CHECK (conference IN ('East', 'West'))
);

CREATE TABLE Team (
  team_id      BIGINT PRIMARY KEY,
  division_id  INTEGER NOT NULL REFERENCES Division(division_id),
  city         VARCHAR(30) NOT NULL,
  name         VARCHAR(50) NOT NULL,
  abbreviation VARCHAR(5) NOT NULL UNIQUE
);

CREATE TABLE Player (
  player_id BIGINT PRIMARY KEY,
  team_id   BIGINT NOT NULL REFERENCES Team(team_id),
  fname     VARCHAR(40) NOT NULL,
  lname     VARCHAR(40) NOT NULL
);

CREATE TABLE Player_Stat (
  player_id         BIGINT NOT NULL REFERENCES Player(player_id),
  season            VARCHAR(7) NOT NULL,
  points_per_game   NUMERIC(4,1) NOT NULL CHECK (points_per_game >= 0),
  assists_per_game  NUMERIC(4,1) NOT NULL CHECK (assists_per_game >= 0),
  rebounds_per_game NUMERIC(4,1) NOT NULL CHECK (rebounds_per_game >= 0),
  PRIMARY KEY (player_id, season)
);
