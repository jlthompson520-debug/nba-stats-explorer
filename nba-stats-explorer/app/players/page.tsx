'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { getJSON, initials, stat, teamLabel, toList, type Player, type Team } from '../../lib/client';

type SortKey = 'name' | 'ppg' | 'apg' | 'rpg';
const PAGE_SIZE = 20;

export default function PlayersPage() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [sort, setSort] = useState<SortKey>('ppg');
  const [order, setOrder] = useState<'asc' | 'desc'>('desc');
  const [team, setTeam] = useState('');
  const [conference, setConference] = useState('');
  const [q, setQ] = useState('');
  const [minPpg, setMinPpg] = useState('');
  const [minApg, setMinApg] = useState('');
  const [minRpg, setMinRpg] = useState('');
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [ready, setReady] = useState(false);

  // Pick up ?team=BOS when arriving from the Teams page.
  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get('team');
    if (fromUrl) setTeam(fromUrl);
    setReady(true);
  }, []);

  useEffect(() => {
    getJSON('/api/teams')
      .then((data) => setTeams(toList<Team>(data, 'teams')))
      .catch(() => {});
  }, []);

  // Reload players when sort, order, team or search changes.
  useEffect(() => {
    if (!ready) return;
    const params = new URLSearchParams({ sort, order });
    if (team) params.set('team', team);
    if (q.trim()) params.set('q', q.trim());
    // Minimum stat filters, handled by the API's WHERE clause.
    if (minPpg !== '') params.set('minPpg', minPpg);
    if (minApg !== '') params.set('minApg', minApg);
    if (minRpg !== '') params.set('minRpg', minRpg);

    setLoading(true);
    setError('');
    const timer = setTimeout(() => {
      getJSON(`/api/players?${params.toString()}`)
        .then((data) => {
          setPlayers(toList<Player>(data, 'players'));
          setPage(0);
        })
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false));
    }, 250); // short wait so typing doesn't send a request on every key

    return () => clearTimeout(timer);
  }, [sort, order, team, q, minPpg, minApg, minRpg, ready]);

  const hasFilters = team || q || conference || minPpg || minApg || minRpg;

  function clearFilters() {
    setTeam('');
    setQ('');
    setConference('');
    setMinPpg('');
    setMinApg('');
    setMinRpg('');
  }

  // Only allow empty or a non-negative number, like "20" or "7.5".
  function minInput(label: string, value: string, set: (v: string) => void) {
    return (
      <label className="min-filter">
        <span>Min {label}</span>
        <input
          className="input"
          type="number"
          min="0"
          step="0.5"
          inputMode="decimal"
          placeholder="0"
          value={value}
          onChange={(e) => {
            const v = e.target.value;
            if (v === '' || Number(v) >= 0) set(v);
          }}
        />
      </label>
    );
  }

  function changeSort(key: SortKey) {
    if (key === sort) {
      setOrder(order === 'desc' ? 'asc' : 'desc');
    } else {
      setSort(key);
      setOrder(key === 'name' ? 'asc' : 'desc');
    }
  }

  function header(key: SortKey, label: string, numeric = false) {
    const active = key === sort;
    const arrow = active ? (order === 'desc' ? ' ↓' : ' ↑') : '';
    return (
      <th
        className={`sortable${active ? ' sorted' : ''}${numeric ? ' num' : ''}`}
        onClick={() => changeSort(key)}
      >
        {label}
        {arrow}
      </th>
    );
  }

  const shown = conference
    ? players.filter((p) => (p.conference || '').toLowerCase().startsWith(conference))
    : players;
  const pages = Math.max(1, Math.ceil(shown.length / PAGE_SIZE));
  const start = page * PAGE_SIZE;
  const rows = shown.slice(start, start + PAGE_SIZE);

  return (
    <>
      <div className="page-head">
        <h1>Players</h1>
        <p>Search, filter, and sort every player’s per-game averages. Click a column to sort.</p>
      </div>

      <div className="card">
        <div className="toolbar">
          <input
            className="input"
            type="search"
            placeholder="Search players…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <select className="select" value={team} onChange={(e) => setTeam(e.target.value)}>
            <option value="">All teams</option>
            {teams.map((t) => (
              <option key={t.abbreviation} value={t.abbreviation}>
                {teamLabel(t)}
              </option>
            ))}
          </select>
          <div className="tabs" role="tablist">
            {[
              ['', 'All'],
              ['east', 'East'],
              ['west', 'West'],
            ].map(([value, label]) => (
              <button
                key={value}
                className={conference === value ? 'tab active' : 'tab'}
                onClick={() => {
                  setConference(value);
                  setPage(0);
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="toolbar">
          {minInput('PPG', minPpg, setMinPpg)}
          {minInput('APG', minApg, setMinApg)}
          {minInput('RPG', minRpg, setMinRpg)}
          {hasFilters && (
            <button className="btn clear-btn" onClick={clearFilters}>
              Clear filters
            </button>
          )}
        </div>

        {error ? (
          <div className="state error">Couldn’t load players: {error}</div>
        ) : loading ? (
          <div className="grid" style={{ gap: 14, padding: '8px 0' }}>
            {Array.from({ length: 8 }).map((_, i) => (
              <div className="skeleton" key={i} />
            ))}
          </div>
        ) : rows.length === 0 ? (
          <div className="state">No players match those filters.</div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th className="num">#</th>
                  {header('name', 'Player')}
                  <th>Team</th>
                  <th>Conf</th>
                  {header('ppg', 'PPG', true)}
                  {header('apg', 'APG', true)}
                  {header('rpg', 'RPG', true)}
                </tr>
              </thead>
              <tbody>
                {rows.map((p, i) => {
                  const east = (p.conference || '').toLowerCase().startsWith('east');
                  return (
                    <tr key={p.player_id}>
                      <td className="num" style={{ color: 'var(--muted)' }}>{start + i + 1}</td>
                      <td>
                        <div className="player-cell">
                          <span className="avatar">{initials(p.name)}</span>
                          <Link href={`/players/${p.player_id}`}>{p.name}</Link>
                        </div>
                      </td>
                      <td>{p.team}</td>
                      <td>
                        {p.conference && (
                          <span className={`badge ${east ? 'east' : 'west'}`}>
                            {east ? 'East' : 'West'}
                          </span>
                        )}
                      </td>
                      <td className="num">{stat(p.ppg)}</td>
                      <td className="num">{stat(p.apg)}</td>
                      <td className="num">{stat(p.rpg)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {!loading && !error && shown.length > 0 && (
          <div className="pager">
            <span>
              Showing {start + 1}–{Math.min(start + PAGE_SIZE, shown.length)} of {shown.length} players
            </span>
            <span>
              <button className="btn" disabled={page === 0} onClick={() => setPage(page - 1)}>
                ← Prev
              </button>
              <button className="btn" disabled={page >= pages - 1} onClick={() => setPage(page + 1)}>
                Next →
              </button>
            </span>
          </div>
        )}
      </div>
    </>
  );
}
