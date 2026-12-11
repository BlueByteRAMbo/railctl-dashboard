import { Barlow, Barlow_Semi_Condensed } from 'next/font/google';
import './globals.css';
import Header from '../components/Header';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';

const body = Barlow({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--f-body' });
const sign = Barlow_Semi_Condensed({ subsets: ['latin'], weight: ['500', '600', '700'], variable: '--f-sign' });

export const metadata = {
  title: 'RailCTL — Indian Railways Dashboard',
  description: 'Unofficial train status, PNR, schedule and route search',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${body.variable} ${sign.variable}`}>
      <body>
        <Header />
        <main className="main">{children}</main>
        <footer className="foot">
          <p>RailCTL is unofficial and not affiliated with Indian Railways or IRCTC. Data comes from RailKit and can lag behind the station.</p>
          <a href="https://www.irctc.co.in" target="_blank" rel="noreferrer">Book or cancel tickets on IRCTC</a>
        </footer>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
