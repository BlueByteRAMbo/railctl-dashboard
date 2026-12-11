'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const nav = [
  ['/live-status', 'Live status'],
  ['/pnr-lookup', 'PNR'],
  ['/trains-between', 'Find trains'],
  ['/availability', 'Seats & fare'],
  ['/station-schedule', 'Schedule'],
  ['/station-board', 'Station board'],
];

export default function Header() {
  const path = usePathname();
  return (
    <header className="bar">
      <div className="bar-in">
        <Link href="/" className="logo" aria-label="RailCTL home">RailCTL</Link>
        <nav aria-label="Main">
          {nav.map(([href, label]) => (
            <Link key={href} href={href} className={path === href ? 'on' : undefined}
              aria-current={path === href ? 'page' : undefined}>{label}</Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
