'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
  { href: '/', icon: '⬡', label: 'Overview' },
  { href: '/live-status', icon: '◉', label: 'Live Status' },
  { href: '/pnr-lookup', icon: '◈', label: 'PNR Lookup' },
  { href: '/station-schedule', icon: '◫', label: 'Train Schedule' },
  { href: '/trains-between', icon: '⇌', label: 'Trains Between' },
  { href: '/availability', icon: '▦', label: 'Seats & Fare' },
  { href: '/station-board', icon: '▤', label: 'Station Board' },
];

export default function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">🚆 RAILCTL</div>
        <div className="logo-sub">Unofficial rail tools</div>
      </div>
      <nav className="sidebar-nav">
        <div className="nav-section-label">Navigation</div>
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`nav-link${pathname === item.href ? ' active' : ''}`}
          >
            <span className="nav-icon">{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="sidebar-footer">
        Not affiliated with Indian Railways or IRCTC.
        <div style={{ marginTop: 6 }}>
          <a href="https://www.irctc.co.in" target="_blank" rel="noreferrer">Book or cancel on IRCTC</a>
        </div>
      </div>
    </aside>
  );
}
