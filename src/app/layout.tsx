import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import { Suspense } from "react";
import { currentViewer, viewerLabel } from "@/lib/viewer";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Project pages read the signed-in viewer and the database on each request.
export const instant = false;

export const metadata: Metadata = {
  title: "SBG Project Management",
  description: "A simpler project management app for construction jobs.",
};

async function ViewerName() {
  const viewer = await currentViewer();
  return <span className="topbar-meta">{viewer ? viewerLabel(viewer) : "Signed out"}</span>;
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body>
        <div className="shell">
          <header className="topbar">
            <Link className="brand" href="/">
              SBG <span>Project Management</span>
            </Link>
            <Suspense fallback={<span className="topbar-meta"> </span>}>
              <ViewerName />
            </Suspense>
          </header>
          {children}
        </div>
      </body>
    </html>
  );
}
