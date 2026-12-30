"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

const items = [
  { href: "", label: "Home" },
  { href: "/daily-reports", label: "Daily reports" },
  { href: "/rfis", label: "RFIs" },
  { href: "/submittals", label: "Submittals" },
  { href: "/contracts", label: "Contracts" },
  { href: "/budget", label: "Budget" },
  { href: "/change-orders", label: "Change orders" },
];

function isActive(pathname: string, base: string, href: string) {
  const target = `${base}${href}`;
  return href === "" ? pathname === base : pathname === target || pathname.startsWith(`${target}/`);
}

export function ProjectNav({ projectId }: { projectId: string }) {
  const pathname = usePathname();
  const base = `/projects/${projectId}`;

  useEffect(() => {
    document.querySelector(".bottom-nav a.active")?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [pathname]);

  useEffect(() => {
    const root = document.documentElement;
    const onFocus = (event: FocusEvent) => {
      const target = event.target;
      if (target instanceof HTMLElement && target.matches("input, select, textarea")) {
        root.classList.add("field-focused");
      }
    };
    const onBlur = () => {
      window.setTimeout(() => {
        const active = document.activeElement;
        if (!(active instanceof HTMLElement) || !active.matches("input, select, textarea")) {
          root.classList.remove("field-focused");
        }
      }, 0);
    };
    document.addEventListener("focusin", onFocus);
    document.addEventListener("focusout", onBlur);
    return () => {
      document.removeEventListener("focusin", onFocus);
      document.removeEventListener("focusout", onBlur);
      root.classList.remove("field-focused");
    };
  }, []);

  return (
    <>
      <nav className="side">
        <Link className="back" href="/">
          All projects
        </Link>
        {items.map((item) => {
          const href = `${base}${item.href}`;
          return (
            <Link key={item.label} href={href} className={isActive(pathname, base, item.href) ? "active" : undefined}>
              {item.label}
            </Link>
          );
        })}
      </nav>
      <nav className="bottom-nav" aria-label="Project">
        <Link href="/" className={pathname === "/" ? "active" : undefined}>
          Projects
        </Link>
        {items.map((item) => {
          const href = `${base}${item.href}`;
          return (
            <Link key={item.label} href={href} className={isActive(pathname, base, item.href) ? "active" : undefined}>
              {item.label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
