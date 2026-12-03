import type { Metadata } from 'next';
import { Suspense } from 'react';
import './globals.css';
import './dashboard.css';
import Sidebar from '../components/Sidebar';

export const metadata: Metadata = {
  title: 'NBA Stats Explorer',
  description: 'Browse 2025–26 NBA teams, players, and stat leaders.',
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <div className="shell">
          <Sidebar />
          <main className="content">
            {/* Pages that read the URL (like /players/[id]) load inside this. */}
            <Suspense fallback={<div className="card state">Loading…</div>}>
              {children}
            </Suspense>
          </main>
        </div>
      </body>
    </html>
  );
}
