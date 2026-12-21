import type { Metadata } from "next";
import { Albert_Sans, DM_Sans, IBM_Plex_Sans } from "next/font/google";
import { SideNav, SiteFooter } from "@/components/SiteChrome";
import "./globals.css";

// Used only for book spine titles on the reading-list shelf.
const plexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["600"],
  display: "swap",
  variable: "--font-spine"
});

// Home page font: thin and simple, close to Apple's SF Pro.
const mainFont = DM_Sans({
  subsets: ["latin"],
  weight: ["200", "300", "400", "500"],
  display: "swap",
  variable: "--font-main"
});

// Font for every page except the home page.
const innerFont = Albert_Sans({
  subsets: ["latin"],
  weight: ["200", "300", "400", "500"],
  display: "swap",
  variable: "--font-inner"
});

// TEMPORARY font preview toggle: ?font=all-albert uses Albert Sans on the home page too,
// ?font=mixed switches back. Remove once a font is picked.
const fontPreviewScript = `try{var q=new URLSearchParams(location.search).get("font");if(q==="all-albert")localStorage.setItem("fontPreview","all-albert");if(q==="mixed")localStorage.removeItem("fontPreview");if(localStorage.getItem("fontPreview")==="all-albert")document.documentElement.classList.add("allAlbert")}catch(e){}`;

export const metadata: Metadata = {
  title: "Pranav Goli",
  description: "Writing and reading notes."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${plexSans.variable} ${mainFont.variable} ${innerFont.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: fontPreviewScript }} />
      </head>
      <body>
        <SideNav />

        <main className="container">{children}</main>

        <SiteFooter />
      </body>
    </html>
  );
}
