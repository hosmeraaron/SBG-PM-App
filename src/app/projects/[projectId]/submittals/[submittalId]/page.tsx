import { notFound } from "next/navigation";
import { ViewOnlyNote } from "@/components/view-only";
import { addSubmittalDocument, saveSubmittal } from "@/lib/actions";
import { getSubmittal } from "@/lib/data";
import { SUBMITTAL_STATUSES } from "@/lib/status";
import { editorState } from "@/lib/viewer";

export default async function SubmittalPage({
  params,
}: {
  params: Promise<{ projectId: string; submittalId: string }>;
}) {
  const { canEdit } = await editorState();
  const { projectId, submittalId } = await params;
  const data = await getSubmittal(projectId, submittalId);
  if (!data) notFound();
  const { submittal, documents } = data;

  return (
    <div className="stack">
      <div>
        <h1>
          {submittal.number} rev {submittal.revision}
        </h1>
        <p className="lede">{submittal.subject}</p>
      </div>
      {canEdit ? null : <ViewOnlyNote />}
      <form action={saveSubmittal} className="card fields">
        <fieldset className="edit-fields" disabled={!canEdit}>
        <input type="hidden" name="projectId" value={projectId} />
        <input type="hidden" name="submittalId" value={submittalId} />
        <label className="wide">
          Subject
          <input name="subject" defaultValue={submittal.subject} required />
        </label>
        <label>
          Revision
          <input name="revision" defaultValue={submittal.revision} />
        </label>
        <label>
          Spec section
          <input name="specSection" defaultValue={submittal.spec_section} />
        </label>
        <label>
          Status
          <select name="status" defaultValue={submittal.status}>
            {SUBMITTAL_STATUSES.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>
        </label>
        <label>
          Due date
          <input type="date" name="dueDate" defaultValue={submittal.due_date} />
        </label>
        {canEdit ? (
        <div className="row-actions">
          <button type="submit">Save submittal</button>
        </div>
        ) : null}
        </fieldset>
      </form>
      <section className="card">
        <h2>Review documents</h2>
        <table>
          <thead>
            <tr>
              <th>Document</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            {documents.map((doc) => (
              <tr key={doc.id}>
                <td>{doc.title}</td>
                <td>{doc.notes || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {canEdit ? (
        <form action={addSubmittalDocument} className="fields" style={{ marginTop: 12 }}>
          <input type="hidden" name="projectId" value={projectId} />
          <input type="hidden" name="submittalId" value={submittalId} />
          <label>
            Document title
            <input name="title" required />
          </label>
          <label>
            Notes
            <input name="notes" />
          </label>
          <div className="row-actions">
            <button type="submit">Add document</button>
          </div>
        </form>
        ) : null}
      </section>
    </div>
  );
}
