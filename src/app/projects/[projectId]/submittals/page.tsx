import Link from "next/link";
import { Badge } from "@/components/badge";
import { ViewOnlyNote } from "@/components/view-only";
import { createSubmittal } from "@/lib/actions";
import { listSubmittals } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { SUBMITTAL_STATUSES } from "@/lib/status";
import { editorState } from "@/lib/viewer";

export default async function SubmittalsPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { canEdit } = await editorState();
  const { projectId } = await params;
  const submittals = await listSubmittals(projectId);

  return (
    <div className="stack">
      <div>
        <p className="kicker">Review</p>
        <h1>Submittals</h1>
        <p className="lede">Track review documents by number, revision, and spec section.</p>
      </div>
      <section className="card">
        <table>
          <thead>
            <tr>
              <th>Number</th>
              <th>Rev</th>
              <th>Spec section</th>
              <th>Subject</th>
              <th>Status</th>
              <th>Due</th>
            </tr>
          </thead>
          <tbody>
            {submittals.map((item) => (
              <tr key={item.id}>
                <td>
                  <Link href={`/projects/${projectId}/submittals/${item.id}`}>{item.number}</Link>
                </td>
                <td>{item.revision}</td>
                <td>{item.spec_section || "—"}</td>
                <td>{item.subject}</td>
                <td>
                  <Badge>{item.status}</Badge>
                </td>
                <td>{formatDate(item.due_date)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      {canEdit ? (
      <section className="card">
        <h2>New submittal</h2>
        <form action={createSubmittal} className="fields">
          <input type="hidden" name="projectId" value={projectId} />
          <label>
            Subject
            <input name="subject" required />
          </label>
          <label>
            Spec section
            <input name="specSection" />
          </label>
          <label>
            Revision
            <input name="revision" defaultValue="0" />
          </label>
          <label>
            Status
            <select name="status" defaultValue="Open">
              {SUBMITTAL_STATUSES.map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>
          </label>
          <label>
            Due date
            <input type="date" name="dueDate" />
          </label>
          <div className="row-actions">
            <button type="submit">Create submittal</button>
          </div>
        </form>
      </section>
      ) : (
        <ViewOnlyNote />
      )}
    </div>
  );
}
