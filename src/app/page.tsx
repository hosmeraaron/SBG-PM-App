import Link from "next/link";
import { Badge } from "@/components/badge";
import { ViewOnlyNote } from "@/components/view-only";
import { createProject } from "@/lib/actions";
import { listProjects } from "@/lib/data";
import { PROJECT_STATUSES } from "@/lib/status";
import { editorState } from "@/lib/viewer";

export default async function ProjectsPage() {
  const { canEdit } = await editorState();
  const projects = await listProjects();

  return (
    <main className="page stack">
      <div>
        <p className="kicker">Jobs</p>
        <h1>Projects</h1>
        <p className="lede">Open a job to see daily reports, RFIs, submittals, contracts, budget, and change orders.</p>
      </div>
      <p className="banner">Sample jobs are loaded so the screens can be reviewed. Replace them with real projects when you are ready.</p>
      <section className="card">
        <div className="project-cards">
          {projects.map((project) => (
            <Link key={project.id} className="project-card" href={`/projects/${project.id}`}>
              <strong>{project.name}</strong>
              <span>
                {project.number} · {project.status} · {project.location || "No location"}
              </span>
            </Link>
          ))}
        </div>
        <table className="project-table">
          <thead>
            <tr>
              <th>Project</th>
              <th>Number</th>
              <th>Status</th>
              <th>Location</th>
            </tr>
          </thead>
          <tbody>
            {projects.map((project) => (
              <tr key={project.id}>
                <td>
                  <Link href={`/projects/${project.id}`}>{project.name}</Link>
                </td>
                <td>{project.number}</td>
                <td>
                  <Badge>{project.status}</Badge>
                </td>
                <td>{project.location || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      {canEdit ? (
      <section className="card">
        <h2>Add project</h2>
        <form action={createProject} className="fields">
          <label>
            Name
            <input name="name" required />
          </label>
          <label>
            Number
            <input name="number" required />
          </label>
          <label>
            Status
            <select name="status" defaultValue="Preconstruction">
              {PROJECT_STATUSES.map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>
          </label>
          <label>
            Location
            <input name="location" />
          </label>
          <div className="row-actions">
            <button type="submit">Create project</button>
          </div>
        </form>
      </section>
      ) : (
        <ViewOnlyNote />
      )}
    </main>
  );
}
