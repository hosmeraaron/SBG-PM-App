import type { Metadata } from "next";
import { Ubuntu } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { canEdit, currentViewer, viewerLabel } from "@/lib/viewer";
import "./globals.css";

const ubuntu = Ubuntu({
  variable: "--font-ubuntu",
  subsets: ["latin"],
  weight: ["300", "400", "500", "700"],
});

// Project pages read the signed-in viewer and the database on each request.
export const instant = false;

export const metadata: Metadata = {
  title: "SBG Project Management",
  description: "Project management for South Bay Grading jobs.",
};

async function ViewerName() {
  const viewer = await currentViewer();
  if (canEdit(viewer) && viewer) return <span className="topbar-meta">{viewerLabel(viewer)}</span>;
  return <span className="topbar-meta">View only</span>;
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${ubuntu.variable} h-full antialiased`}>
      <body>
        <div className="shell">
          <header className="topbar">
            <Link className="brand" href="/">
              <Image src="/sbg-logo.png" alt="South Bay Grading" width={58} height={48} priority />
              <span className="brand-copy">
                <span className="kicker">South Bay Grading</span>
                <strong>Project management</strong>
              </span>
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
