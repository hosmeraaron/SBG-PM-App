import Link from "next/link";
import { Badge } from "@/components/badge";
import { ViewOnlyNote } from "@/components/view-only";
import { createDailyReport } from "@/lib/actions";
import { listDailyReports } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { editorState } from "@/lib/viewer";

export default async function DailyReportsPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { canEdit } = await editorState();
  const { projectId } = await params;
  const reports = await listDailyReports(projectId);

  return (
    <div className="stack">
      <div>
        <p className="kicker">Field</p>
        <h1>Daily reports</h1>
        <p className="lede">One report per date. Opening a date that already has a report takes you to that report.</p>
      </div>
      <section className="card">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Status</th>
              <th>Weather</th>
              <th>Labor hours</th>
              <th>Equipment hours</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            {reports.map((report) => (
              <tr key={report.id}>
                <td>
                  <Link href={`/projects/${projectId}/daily-reports/${report.id}`}>{formatDate(report.report_date)}</Link>
                </td>
                <td>
                  <Badge>{report.status}</Badge>
                </td>
                <td>{report.weather || "—"}</td>
                <td>{report.labor_hours}</td>
                <td>{report.equipment_hours}</td>
                <td>{report.notes || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      {canEdit ? (
      <section className="card">
        <h2>New daily report</h2>
        <form action={createDailyReport} className="row-actions">
          <input type="hidden" name="projectId" value={projectId} />
          <label>
            Date
            <input type="date" name="reportDate" required />
          </label>
          <button type="submit">Create or open</button>
        </form>
      </section>
      ) : (
        <ViewOnlyNote />
      )}
    </div>
  );
}
