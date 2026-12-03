import type { Metadata } from 'next';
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
          <main className="content">{children}</main>
        </div>
      </body>
    </html>
  );
}
