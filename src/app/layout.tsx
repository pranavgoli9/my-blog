import type { Metadata } from "next";
import Link from "next/link";
import { IBM_Plex_Sans } from "next/font/google";
import "./globals.css";

const plexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap"
});

export const metadata: Metadata = {
  title: "Pranav Goli",
  description: "Writing and reading notes."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={plexSans.className}>
      <body>
        <header className="siteHeader">
          <div className="container headerInner">
            <Link className="brand" href="/">
              Pranav Goli
            </Link>
            <nav className="topNav" aria-label="Primary">
              <Link className="topNavLink" href="/posts">
                Posts
              </Link>
              <Link className="topNavLink" href="/pitches">
                Pitches
              </Link>
              <Link className="topNavLink" href="/reading-list">
                Reading List
              </Link>
            </nav>
          </div>
        </header>

        <main className="container">{children}</main>

        <footer className="container siteFooter">
          <div className="socialLinks">
            <a href="https://www.linkedin.com/in/pranavgoli" target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
            <a href="https://x.com/pranavgoli1000" target="_blank" rel="noopener noreferrer">
              X
            </a>
          </div>
        </footer>
      </body>
    </html>
  );
}
