import Link from "next/link";

const items = [
  { href: "", label: "Home" },
  { href: "/daily-reports", label: "Daily reports" },
  { href: "/rfis", label: "RFIs" },
  { href: "/submittals", label: "Submittals" },
  { href: "/contracts", label: "Contracts" },
  { href: "/budget", label: "Budget" },
  { href: "/change-orders", label: "Change orders" },
];

export function ProjectNav({ projectId }: { projectId: string }) {
  const base = `/projects/${projectId}`;
  return (
    <nav className="side">
      <Link className="back" href="/">
        All projects
      </Link>
      {items.map((item) => (
        <Link key={item.label} href={`${base}${item.href}`}>
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
