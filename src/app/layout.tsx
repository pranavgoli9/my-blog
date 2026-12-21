import type { Metadata } from "next";
import { Albert_Sans, IBM_Plex_Sans } from "next/font/google";
import { SideNav, SiteFooter } from "@/components/SiteChrome";
import "./globals.css";

// Used only for book spine titles on the reading-list shelf.
const plexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["600"],
  display: "swap",
  variable: "--font-spine"
});

// Site-wide font: thin and simple on the home page, regular elsewhere.
const mainFont = Albert_Sans({
  subsets: ["latin"],
  weight: ["200", "300", "400", "500"],
  display: "swap",
  variable: "--font-main"
});

// TEMPORARY transition preview: ?transition=fade|rise|slow|none (remembered). Remove once picked.
const transitionPreviewScript = `try{var t=new URLSearchParams(location.search).get("transition");if(t)localStorage.setItem("transitionPreview",t);t=localStorage.getItem("transitionPreview");if(t)document.documentElement.setAttribute("data-transition",t)}catch(e){}`;

export const metadata: Metadata = {
  title: "Pranav Goli",
  description: "Writing and reading notes."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${plexSans.variable} ${mainFont.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: transitionPreviewScript }} />
      </head>
      <body>
        <SideNav />

        <main className="container">{children}</main>

        <SiteFooter />
      </body>
    </html>
  );
}
