import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/badge";
import { SignedOut } from "@/components/signed-out";
import { getProject, projectCounts } from "@/lib/data";
import { money } from "@/lib/format";
import { currentViewer } from "@/lib/viewer";

export default async function ProjectHome({ params }: { params: Promise<{ projectId: string }> }) {
  const viewer = await currentViewer();
  if (!viewer) return <SignedOut />;
  const { projectId } = await params;
  const project = await getProject(projectId);
  if (!project) notFound();
  const counts = await projectCounts(projectId);
  const base = `/projects/${projectId}`;

  return (
    <div className="stack">
      <div>
        <p className="kicker">Project</p>
        <h1>{project.name}</h1>
        <p className="lede">
          {project.number} · {project.location || "No location"} · <Badge>{project.status}</Badge>
        </p>
      </div>
      <div className="counts">
        <Link className="count" href={`${base}/daily-reports`}>
          <span>Daily reports</span>
          <strong>{counts.dailyReports}</strong>
        </Link>
        <Link className="count" href={`${base}/rfis`}>
          <span>Open RFIs</span>
          <strong>{counts.openRfis}</strong>
        </Link>
        <Link className="count" href={`${base}/submittals`}>
          <span>Open submittals</span>
          <strong>{counts.openSubmittals}</strong>
        </Link>
        <Link className="count" href={`${base}/contracts`}>
          <span>Contracts</span>
          <strong>{counts.contracts}</strong>
        </Link>
        <Link className="count" href={`${base}/budget`}>
          <span>Original budget</span>
          <strong className="money">{money(counts.originalBudget)}</strong>
        </Link>
        <Link className="count" href={`${base}/change-orders`}>
          <span>Open change orders</span>
          <strong>{counts.openChanges}</strong>
        </Link>
      </div>
    </div>
  );
}
