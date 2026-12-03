'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Suspense } from 'react';

const links = [
  { href: '/', label: 'Dashboard', icon: '▦' },
  { href: '/players', label: 'Players', icon: '◉' },
  { href: '/teams', label: 'Teams', icon: '⬢' },
];

function NavLinks({ pathname }: { pathname: string | null }) {
  function isActive(href: string) {
    if (!pathname) return false;
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(href + '/');
  }

  return (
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
  );
}

// usePathname() only has a value when the page loads, so it lives inside
// <Suspense>. Until then, the links show without a highlighted one.
function ActiveNavLinks() {
  const pathname = usePathname();
  return <NavLinks pathname={pathname} />;
}

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <Link href="/" className="brand">
        <span className="brand-mark">NBA</span>
        <span className="brand-text">Stats Explorer</span>
      </Link>
      <Suspense fallback={<NavLinks pathname={null} />}>
        <ActiveNavLinks />
      </Suspense>
      <p className="sidebar-foot">2025–26 regular season</p>
    </aside>
  );
}
