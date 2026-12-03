'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { getJSON, teamLabel, toList, type Team } from '../../lib/client';

export default function TeamsPage() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [conference, setConference] = useState<'east' | 'west'>('east');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getJSON('/api/teams')
      .then((data) => setTeams(toList<Team>(data, 'teams')))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // Group the chosen conference's teams by division.
  const inConf = teams.filter((t) => (t.conference || '').toLowerCase().startsWith(conference));
  const divisions: Record<string, Team[]> = {};
  for (const t of inConf) {
    const d = t.division || 'Other';
    (divisions[d] ||= []).push(t);
  }
  const divisionNames = Object.keys(divisions).sort();

  return (
    <>
      <div className="page-head">
        <h1>Teams</h1>
        <p>All 30 teams by conference and division. Click a team to see its players.</p>
      </div>

      <div className="toolbar">
        <div className="tabs" role="tablist">
          <button
            className={conference === 'east' ? 'tab active' : 'tab'}
            onClick={() => setConference('east')}
          >
            Eastern Conference
          </button>
          <button
            className={conference === 'west' ? 'tab active' : 'tab'}
            onClick={() => setConference('west')}
          >
            Western Conference
          </button>
        </div>
      </div>

      {error ? (
        <div className="card state error">Couldn’t load teams: {error}</div>
      ) : loading ? (
        <div className="card state">Loading teams…</div>
      ) : (
        <div className="grid grid-3">
          {divisionNames.map((d) => (
            <div className="card" key={d}>
              <h2>{d}</h2>
              <p className="sub">{divisions[d].length} teams</p>
              <ul className="team-list">
                {divisions[d]
                  .sort((a, b) => teamLabel(a).localeCompare(teamLabel(b)))
                  .map((t) => (
                    <li key={t.abbreviation}>
                      <Link href={`/players?team=${encodeURIComponent(t.abbreviation)}`}>
                        <span className="team-abbr">{t.abbreviation}</span>
                        <span className="team-name">{teamLabel(t)}</span>
                      </Link>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
