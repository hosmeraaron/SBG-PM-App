import Link from "next/link";
import { Badge } from "@/components/badge";
import { ViewOnlyNote } from "@/components/view-only";
import { createRfi } from "@/lib/actions";
import { listRfis } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { RFI_STATUSES } from "@/lib/status";
import { editorState } from "@/lib/viewer";

export default async function RfisPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { canEdit } = await editorState();
  const { projectId } = await params;
  const rfis = await listRfis(projectId);

  return (
    <div className="stack">
      <div>
        <p className="kicker">Requests</p>
        <h1>RFIs</h1>
        <p className="lede">Questions, answers, and comments for the job.</p>
      </div>
      <section className="card">
        <table>
          <thead>
            <tr>
              <th>Number</th>
              <th>Subject</th>
              <th>Status</th>
              <th>Assignee</th>
              <th>Due</th>
            </tr>
          </thead>
          <tbody>
            {rfis.map((rfi) => (
              <tr key={rfi.id}>
                <td>
                  <Link href={`/projects/${projectId}/rfis/${rfi.id}`}>{rfi.number}</Link>
                </td>
                <td>{rfi.subject}</td>
                <td>
                  <Badge>{rfi.status}</Badge>
                </td>
                <td>{rfi.assignee || "—"}</td>
                <td>{formatDate(rfi.due_date)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      {canEdit ? (
      <section className="card">
        <h2>New RFI</h2>
        <form action={createRfi} className="fields">
          <input type="hidden" name="projectId" value={projectId} />
          <label>
            Subject
            <input name="subject" required />
          </label>
          <label>
            Assignee
            <input name="assignee" />
          </label>
          <label>
            Status
            <select name="status" defaultValue="Open">
              {RFI_STATUSES.map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>
          </label>
          <label>
            Due date
            <input type="date" name="dueDate" />
          </label>
          <label className="wide">
            Question
            <textarea name="question" />
          </label>
          <div className="row-actions">
            <button type="submit">Create RFI</button>
          </div>
        </form>
      </section>
      ) : (
        <ViewOnlyNote />
      )}
    </div>
  );
}
