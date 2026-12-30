import { notFound } from "next/navigation";
import { ViewOnlyNote } from "@/components/view-only";
import { addRfiComment, saveRfi } from "@/lib/actions";
import { getRfi } from "@/lib/data";
import { RFI_STATUSES } from "@/lib/status";
import { editorState } from "@/lib/viewer";

export default async function RfiPage({
  params,
}: {
  params: Promise<{ projectId: string; rfiId: string }>;
}) {
  const { canEdit } = await editorState();
  const { projectId, rfiId } = await params;
  const data = await getRfi(projectId, rfiId);
  if (!data) notFound();
  const { rfi, comments } = data;

  return (
    <div className="stack">
      <div>
        <h1>{rfi.number}</h1>
        <p className="lede">{rfi.subject}</p>
      </div>
      {canEdit ? null : <ViewOnlyNote />}
      <form action={saveRfi} className="card fields">
        <fieldset className="edit-fields" disabled={!canEdit}>
        <input type="hidden" name="projectId" value={projectId} />
        <input type="hidden" name="rfiId" value={rfiId} />
        <label className="wide">
          Subject
          <input name="subject" defaultValue={rfi.subject} required />
        </label>
        <label>
          Status
          <select name="status" defaultValue={rfi.status}>
            {RFI_STATUSES.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>
        </label>
        <label>
          Assignee
          <input name="assignee" defaultValue={rfi.assignee} />
        </label>
        <label>
          Due date
          <input type="date" name="dueDate" defaultValue={rfi.due_date} />
        </label>
        <label className="wide">
          Question
          <textarea name="question" defaultValue={rfi.question} />
        </label>
        <label className="wide">
          Answer
          <textarea name="answer" defaultValue={rfi.answer} />
        </label>
        {canEdit ? (
        <div className="row-actions">
          <button type="submit">Save RFI</button>
        </div>
        ) : null}
        </fieldset>
      </form>
      <section className="card">
        <h2>Comments</h2>
        {comments.length === 0 ? <p className="muted">No comments yet.</p> : null}
        <ul>
          {comments.map((comment) => (
            <li key={comment.id}>
              <strong>{comment.author}</strong> — {comment.body}
            </li>
          ))}
        </ul>
        {canEdit ? (
        <form action={addRfiComment} className="fields">
          <input type="hidden" name="projectId" value={projectId} />
          <input type="hidden" name="rfiId" value={rfiId} />
          <label className="wide">
            Add comment
            <textarea name="body" required />
          </label>
          <div className="row-actions">
            <button type="submit">Add comment</button>
          </div>
        </form>
        ) : null}
      </section>
    </div>
  );
}
