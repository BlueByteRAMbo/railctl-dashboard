import './globals.css';
import Sidebar from '../components/Sidebar';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';

export const metadata = {
  title: 'RailCTL — Indian Railways Dashboard',
  description: 'Unofficial train status, PNR, schedule and route search',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <div className="app-shell dot-grid">
          <Sidebar />
          <main className="main-content">{children}</main>
        </div>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
