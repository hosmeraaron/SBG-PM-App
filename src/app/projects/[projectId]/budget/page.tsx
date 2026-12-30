import { ViewOnlyNote } from "@/components/view-only";
import { createBudgetCode, saveBudgetCode } from "@/lib/actions";
import { budgetSummary, listChangeOrders, listProjectSov } from "@/lib/data";
import { money } from "@/lib/format";
import { CHANGE_KINDS } from "@/lib/status";
import { editorState } from "@/lib/viewer";

export default async function BudgetPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { canEdit } = await editorState();
  const { projectId } = await params;
  const [rows, sov, changes] = await Promise.all([
    budgetSummary(projectId),
    listProjectSov(projectId),
    listChangeOrders(projectId),
  ]);
  const totals = rows.reduce(
    (sum, row) => ({
      original: sum.original + row.original_budget,
      commitments: sum.commitments + row.commitments,
      pending: sum.pending + row.pending_changes,
    }),
    { original: 0, commitments: 0, pending: 0 },
  );

  return (
    <div className="stack">
      <div>
        <p className="kicker">Estimate</p>
        <h1>Budget</h1>
        <p className="lede">
          Budget codes join prime and subcontract schedule lines. Commitments are subcontract schedule values plus
          approved subcontract change orders. Pending changes count open change orders, and a linked follow-on is
          counted once with its potential change order.
        </p>
      </div>
      <div className="counts">
        <div className="count">
          <span>Original budget</span>
          <strong className="money">{money(totals.original)}</strong>
        </div>
        <div className="count">
          <span>Commitments</span>
          <strong className="money">{money(totals.commitments)}</strong>
        </div>
        <div className="count">
          <span>Pending changes</span>
          <strong className="money">{money(totals.pending)}</strong>
        </div>
      </div>
      <section className="card">
        <table>
          <thead>
            <tr>
              <th>Code</th>
              <th>Description</th>
              <th>Original budget</th>
              <th>Commitments</th>
              <th>Pending changes</th>
              <th>Approved prime changes</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{row.code}</td>
                <td>{row.description}</td>
                <td className="money">{money(row.original_budget)}</td>
                <td className="money">{money(row.commitments)}</td>
                <td className="money">{money(row.pending_changes)}</td>
                <td className="money">{money(row.approved_prime_changes)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      {canEdit ? (
      <>
      <section className="card">
        <h2>Update a budget code</h2>
        <div className="stack">
          {rows.map((row) => (
            <form key={row.id} action={saveBudgetCode} className="fields">
              <input type="hidden" name="projectId" value={projectId} />
              <input type="hidden" name="budgetCodeId" value={row.id} />
              <label>
                {row.code} description
                <input name="description" defaultValue={row.description} />
              </label>
              <label>
                Original budget
                <input name="originalBudget" type="number" step="0.01" defaultValue={row.original_budget} />
              </label>
              <div className="row-actions">
                <button type="submit" className="secondary">
                  Save {row.code}
                </button>
              </div>
            </form>
          ))}
        </div>
      </section>
      <section className="card">
        <h2>Add budget code</h2>
        <form action={createBudgetCode} className="fields">
          <input type="hidden" name="projectId" value={projectId} />
          <label>
            Code
            <input name="code" required />
          </label>
          <label>
            Description
            <input name="description" required />
          </label>
          <label>
            Original budget
            <input name="originalBudget" type="number" step="0.01" defaultValue={0} />
          </label>
          <div className="row-actions">
            <button type="submit">Add code</button>
          </div>
        </form>
      </section>
      </>
      ) : (
        <ViewOnlyNote />
      )}
      <section className="card">
        <h2>Schedule lines on these codes</h2>
        <table>
          <thead>
            <tr>
              <th>Budget code</th>
              <th>Contract</th>
              <th>Item</th>
              <th>Description</th>
              <th>Scheduled value</th>
            </tr>
          </thead>
          <tbody>
            {sov.map((line) => (
              <tr key={line.id}>
                <td>{line.budget_code || "—"}</td>
                <td>
                  {line.contract_number} · {line.contract_type === "prime" ? "Prime" : "Subcontract"}
                </td>
                <td>{line.item_no}</td>
                <td>{line.description}</td>
                <td className="money">{money(line.scheduled_value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section className="card">
        <h2>Change orders posted to budget codes</h2>
        <table>
          <thead>
            <tr>
              <th>Number</th>
              <th>Type</th>
              <th>Budget code</th>
              <th>Status</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>
            {changes.map((change) => (
              <tr key={change.id}>
                <td>{change.number}</td>
                <td>{CHANGE_KINDS.find((item) => item.kind === change.kind)?.short ?? change.kind}</td>
                <td>{change.budget_code || "—"}</td>
                <td>{change.status}</td>
                <td className="money">{money(change.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
