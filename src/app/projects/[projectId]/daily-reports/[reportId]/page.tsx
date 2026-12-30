import { notFound } from "next/navigation";
import { ViewOnlyNote } from "@/components/view-only";
import { addEquipment, addLabor, saveDailyReport } from "@/lib/actions";
import { getDailyReport } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { DAILY_STATUSES } from "@/lib/status";
import { editorState } from "@/lib/viewer";

export default async function DailyReportPage({
  params,
}: {
  params: Promise<{ projectId: string; reportId: string }>;
}) {
  const { canEdit } = await editorState();
  const { projectId, reportId } = await params;
  const data = await getDailyReport(projectId, reportId);
  if (!data) notFound();
  const { report, labor, equipment } = data;

  return (
    <div className="stack">
      <div>
        <h1>Daily report</h1>
        <p className="lede">{formatDate(report.report_date)}</p>
      </div>
      {canEdit ? null : <ViewOnlyNote />}
      <form action={saveDailyReport} className="card fields">
        <fieldset className="edit-fields" disabled={!canEdit}>
        <input type="hidden" name="projectId" value={projectId} />
        <input type="hidden" name="reportId" value={reportId} />
        <label>
          Status
          <select name="status" defaultValue={report.status}>
            {DAILY_STATUSES.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>
        </label>
        <label>
          Weather
          <input name="weather" defaultValue={report.weather} />
        </label>
        <label>
          High °F
          <input name="tempHigh" type="number" step="0.1" defaultValue={report.temp_high ?? ""} />
        </label>
        <label>
          Low °F
          <input name="tempLow" type="number" step="0.1" defaultValue={report.temp_low ?? ""} />
        </label>
        <label>
          Rainfall (in)
          <input name="rainfall" type="number" step="0.01" defaultValue={report.rainfall} />
        </label>
        <label>
          Snowfall (in)
          <input name="snowfall" type="number" step="0.01" defaultValue={report.snowfall} />
        </label>
        <label>
          Lost productivity (hours)
          <input name="lostProductivity" type="number" step="0.25" defaultValue={report.lost_productivity} />
        </label>
        <label className="wide">
          Notes
          <textarea name="notes" defaultValue={report.notes} />
        </label>
        {canEdit ? (
        <div className="row-actions">
          <button type="submit">Save report</button>
        </div>
        ) : null}
        </fieldset>
      </form>

      <section className="card">
        <h2>Labor</h2>
        <table>
          <thead>
            <tr>
              <th>Company</th>
              <th>Trade</th>
              <th>Workers</th>
              <th>Hours</th>
            </tr>
          </thead>
          <tbody>
            {labor.map((row) => (
              <tr key={row.id}>
                <td>{row.company}</td>
                <td>{row.trade || "—"}</td>
                <td>{row.workers}</td>
                <td>{row.hours}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {canEdit ? (
        <form action={addLabor} className="fields" style={{ marginTop: 12 }}>
          <input type="hidden" name="projectId" value={projectId} />
          <input type="hidden" name="reportId" value={reportId} />
          <label>
            Company
            <input name="company" required />
          </label>
          <label>
            Trade
            <input name="trade" />
          </label>
          <label>
            Workers
            <input name="workers" type="number" min="0" defaultValue={1} />
          </label>
          <label>
            Hours
            <input name="hours" type="number" step="0.25" defaultValue={8} />
          </label>
          <div className="row-actions">
            <button type="submit">Add labor</button>
          </div>
        </form>
        ) : null}
      </section>

      <section className="card">
        <h2>Equipment</h2>
        <table>
          <thead>
            <tr>
              <th>Equipment</th>
              <th>Quantity</th>
              <th>Hours</th>
            </tr>
          </thead>
          <tbody>
            {equipment.map((row) => (
              <tr key={row.id}>
                <td>{row.name}</td>
                <td>{row.quantity}</td>
                <td>{row.hours}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {canEdit ? (
        <form action={addEquipment} className="fields" style={{ marginTop: 12 }}>
          <input type="hidden" name="projectId" value={projectId} />
          <input type="hidden" name="reportId" value={reportId} />
          <label>
            Equipment
            <input name="name" required />
          </label>
          <label>
            Quantity
            <input name="quantity" type="number" step="1" defaultValue={1} />
          </label>
          <label>
            Hours
            <input name="hours" type="number" step="0.25" defaultValue={8} />
          </label>
          <div className="row-actions">
            <button type="submit">Add equipment</button>
          </div>
        </form>
        ) : null}
      </section>
    </div>
  );
}
