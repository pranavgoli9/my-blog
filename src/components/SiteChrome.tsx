"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_LINKS = [
  { href: "/pitches", label: "Pitches" },
  { href: "/posts", label: "Writing" },
  { href: "/reading-list", label: "Reading" }
];

/** Top-left navigation, shown on every page except the home page. */
export function SideNav() {
  const pathname = usePathname();
  if (pathname === "/") return null;

  return (
    <nav className="sideNav" aria-label="Primary">
      <Link className="sideNavTitle" href="/">
        Pranav Goli
      </Link>
      {NAV_LINKS.map(({ href, label }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            className="sideNavLink"
            href={href}
            aria-current={active ? "page" : undefined}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

export function SiteFooter() {
  const pathname = usePathname();
  const isHome = pathname === "/";

  return (
    <footer className={isHome ? "siteFooter homeFooter" : "container siteFooter"}>
      <div className="socialLinks">
        <a href="https://x.com/pranavgoli1000" target="_blank" rel="noopener noreferrer">
          X
        </a>
        <a href="https://www.linkedin.com/in/pranavgoli" target="_blank" rel="noopener noreferrer">
          LinkedIn
        </a>
      </div>
    </footer>
  );
}
