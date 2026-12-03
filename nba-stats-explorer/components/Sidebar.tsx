'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [
  { href: '/', label: 'Dashboard', icon: '▦' },
  { href: '/players', label: 'Players', icon: '◉' },
  { href: '/teams', label: 'Teams', icon: '⬢' },
];

export default function Sidebar() {
  const pathname = usePathname();

  function isActive(href: string) {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(href + '/');
  }

  return (
    <aside className="sidebar">
      <Link href="/" className="brand">
        <span className="brand-mark">NBA</span>
        <span className="brand-text">Stats Explorer</span>
      </Link>
      <nav className="nav">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={isActive(link.href) ? 'nav-link active' : 'nav-link'}
          >
            <span className="nav-icon" aria-hidden="true">{link.icon}</span>
            {link.label}
          </Link>
        ))}
      </nav>
      <p className="sidebar-foot">2025–26 regular season</p>
    </aside>
  );
}
