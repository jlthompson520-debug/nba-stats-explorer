'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { getJSON, initials, stat, toList, type Player, type Team } from '../lib/client';

type Cat = { key: 'ppg' | 'apg' | 'rpg'; title: string; unit: string };

const categories: Cat[] = [
  { key: 'ppg', title: 'Points leaders', unit: 'PPG' },
  { key: 'apg', title: 'Assists leaders', unit: 'APG' },
  { key: 'rpg', title: 'Rebounds leaders', unit: 'RPG' },
];

function top(players: Player[], key: Cat['key'], n = 10): Player[] {
  return [...players].sort((a, b) => Number(b[key]) - Number(a[key])).slice(0, n);
}

export default function DashboardPage() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([getJSON('/api/players?sort=ppg&order=desc'), getJSON('/api/teams')])
      .then(([p, t]) => {
        setPlayers(toList<Player>(p, 'players'));
        setTeams(toList<Team>(t, 'teams'));
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const scorer = top(players, 'ppg', 1)[0];
  const passer = top(players, 'apg', 1)[0];
  const rebounder = top(players, 'rpg', 1)[0];

  const kpis = [
    { label: 'Players', value: String(players.length), note: 'in the database' },
    { label: 'Top scorer', value: scorer ? `${stat(scorer.ppg)}` : '–', note: scorer ? `${scorer.name} · PPG` : '' },
    { label: 'Top passer', value: passer ? `${stat(passer.apg)}` : '–', note: passer ? `${passer.name} · APG` : '' },
    { label: 'Top rebounder', value: rebounder ? `${stat(rebounder.rpg)}` : '–', note: rebounder ? `${rebounder.name} · RPG` : '' },
  ];

  return (
    <>
      <div className="page-head">
        <h1>Dashboard</h1>
        <p>
          2025–26 season leaders across {teams.length || 30} teams, pulled live from the database.
        </p>
      </div>

      {error && <div className="card state error">Couldn’t load data: {error}</div>}

      <div className="grid grid-4">
        {kpis.map((k) => (
          <div className="card" key={k.label}>
            <p className="kpi-label">{k.label}</p>
            {loading ? (
              <div className="skeleton" style={{ height: 28, width: '60%' }} />
            ) : (
              <p className="kpi-value">{k.value}</p>
            )}
            <p className="kpi-note">{k.note || ' '}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-3 section">
        {categories.map((cat) => (
          <div className="card" key={cat.key}>
            <h2>{cat.title}</h2>
            <p className="sub">Top 10 by {cat.unit}</p>
            {loading ? (
              <div className="grid" style={{ gap: 12 }}>
                {Array.from({ length: 6 }).map((_, i) => (
                  <div className="skeleton" key={i} />
                ))}
              </div>
            ) : (
              <ol className="leader-list">
                {top(players, cat.key).map((p, i) => (
                  <li key={p.player_id}>
                    <span className="rank">{i + 1}</span>
                    <span className="avatar">{initials(p.name)}</span>
                    <span className="leader-name">
                      <Link href={`/players/${p.player_id}`}>{p.name}</Link>
                      <div className="leader-team">{p.team_name || p.team}</div>
                    </span>
                    <span className="leader-value">{stat(p[cat.key])}</span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
