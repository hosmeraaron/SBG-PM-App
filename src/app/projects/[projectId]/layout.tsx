import { Suspense } from "react";
import { ProjectNav } from "@/components/project-nav";

// Project pages read the signed-in viewer and the database on each request.
export const instant = false;

export default function ProjectLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ projectId: string }>;
}) {
  return (
    <div className="project-frame">
      <Suspense fallback={<nav className="side">Loading…</nav>}>
        <Nav params={params} />
      </Suspense>
      <div className="project-main">{children}</div>
    </div>
  );
}

async function Nav({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  return <ProjectNav projectId={projectId} />;
}
