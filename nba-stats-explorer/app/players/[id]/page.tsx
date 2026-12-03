'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getJSON, initials, stat, toList, toOne, type Player } from '../../../lib/client';

type Key = 'ppg' | 'apg' | 'rpg';
const stats: { key: Key; label: string }[] = [
  { key: 'ppg', label: 'Points per game' },
  { key: 'apg', label: 'Assists per game' },
  { key: 'rpg', label: 'Rebounds per game' },
];

export default function PlayerPage() {
  const params = useParams();
  const id = String(params.id);

  const [player, setPlayer] = useState<Player | null>(null);
  const [all, setAll] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    Promise.all([getJSON(`/api/players/${id}`), getJSON('/api/players?sort=ppg&order=desc')])
      .then(([one, list]) => {
        setPlayer(toOne<Player>(one, 'player'));
        setAll(toList<Player>(list, 'players'));
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div className="card state">Loading player…</div>;
  }
  if (error || !player) {
    return (
      <>
        <Link href="/players" className="crumb">← All players</Link>
        <div className="card state error">{error || 'Player not found.'}</div>
      </>
    );
  }

  const east = (player.conference || '').toLowerCase().startsWith('east');
  const teammates = all
    .filter((p) => p.team === player.team && String(p.player_id) !== String(player.player_id))
    .slice(0, 8);

  // League rank and best value for each stat, for the comparison bars.
  function rankOf(key: Key) {
    const sorted = [...all].sort((a, b) => Number(b[key]) - Number(a[key]));
    const rank = sorted.findIndex((p) => String(p.player_id) === String(player!.player_id)) + 1;
    const best = Number(sorted[0]?.[key]) || 1;
    return { rank, best };
  }

  return (
    <>
      <Link href="/players" className="crumb">← All players</Link>

      <div className="card">
        <div className="profile">
          <span className="avatar lg">{initials(player.name)}</span>
          <div>
            <h1>{player.name}</h1>
            <div className="profile-meta">
              <span className="badge">{player.team_name || player.team}</span>
              {player.division && <span className="badge">{player.division} Division</span>}
              {player.conference && (
                <span className={`badge ${east ? 'east' : 'west'}`}>{player.conference}</span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-3 section">
        {stats.map((s) => {
          const { rank } = rankOf(s.key);
          return (
            <div className="card" key={s.key}>
              <p className="kpi-label">{s.label}</p>
              <p className="kpi-value">{stat(player[s.key])}</p>
              <p className="kpi-note">{rank > 0 ? `#${rank} of ${all.length} players` : ' '}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-2 section">
        <div className="card">
          <h2>Compared with the league leader</h2>
          <p className="sub">Each bar is this player’s average as a share of the top player’s.</p>
          {stats.map((s) => {
            const { best } = rankOf(s.key);
            const value = Number(player[s.key]) || 0;
            const pct = Math.max(2, Math.min(100, (value / best) * 100));
            return (
              <div className="bar-row" key={s.key}>
                <div className="bar-top">
                  <span>{s.key.toUpperCase()} {stat(value)}</span>
                  <span>leader {stat(best)}</span>
                </div>
                <div className="bar">
                  <div className="bar-fill" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>

        <div className="card">
          <h2>Teammates</h2>
          <p className="sub">Top scorers on {player.team_name || player.team}</p>
          {teammates.length === 0 ? (
            <div className="state">No teammates in the database.</div>
          ) : (
            <ol className="leader-list">
              {teammates.map((p) => (
                <li key={p.player_id}>
                  <span className="avatar">{initials(p.name)}</span>
                  <span className="leader-name">
                    <Link href={`/players/${p.player_id}`}>{p.name}</Link>
                  </span>
                  <span className="leader-value">{stat(p.ppg)} PPG</span>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </>
  );
}
