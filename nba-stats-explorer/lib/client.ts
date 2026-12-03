// Shared helpers and types for the pages (runs in the browser).

export type Player = {
  player_id: number | string;
  name: string;
  team: string;
  team_name?: string;
  division?: string;
  conference?: string;
  ppg: number | string;
  apg: number | string;
  rpg: number | string;
};

export type Team = {
  abbreviation: string;
  city?: string;
  name: string;
  division?: string;
  conference?: string;
};

// The API may return a plain list or an object holding the list.
export function toList<T>(data: unknown, key: string): T[] {
  if (Array.isArray(data)) return data as T[];
  if (data && typeof data === 'object') {
    const obj = data as Record<string, unknown>;
    for (const k of [key, 'rows', 'data', 'results']) {
      if (Array.isArray(obj[k])) return obj[k] as T[];
    }
  }
  return [];
}

// The player detail route may return the player, a list, or { player: ... }.
export function toOne<T>(data: unknown, key: string): T | null {
  if (Array.isArray(data)) return (data[0] as T) ?? null;
  if (data && typeof data === 'object') {
    const obj = data as Record<string, unknown>;
    if (obj[key] && typeof obj[key] === 'object') {
      return toOne<T>(obj[key], key);
    }
    if ('name' in obj) return obj as T;
    const list = toList<T>(data, key);
    return list[0] ?? null;
  }
  return null;
}

export async function getJSON(url: string): Promise<unknown> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Request to ${url} failed (${res.status})`);
  return res.json();
}

export function stat(value: number | string | undefined): string {
  const n = Number(value);
  return Number.isFinite(n) ? n.toFixed(1) : '–';
}

export function teamLabel(t: Team): string {
  return t.city ? `${t.city} ${t.name}` : t.name;
}

export function initials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}
