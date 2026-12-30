import Link from "next/link";
import { Badge } from "@/components/badge";
import { ViewOnlyNote } from "@/components/view-only";
import { createChangeOrder } from "@/lib/actions";
import { listBudgetCodes, listChangeOrders, listContracts } from "@/lib/data";
import { formatDate, money } from "@/lib/format";
import { CHANGE_KINDS, CHANGE_STATUSES, changeMeta, isChangeKind } from "@/lib/status";
import { editorState } from "@/lib/viewer";

export default async function ChangeOrdersPage({
  params,
  searchParams,
}: {
  params: Promise<{ projectId: string }>;
  searchParams: Promise<{ kind?: string }>;
}) {
  const { canEdit } = await editorState();
  const { projectId } = await params;
  const query = await searchParams;
  const kind = query.kind && isChangeKind(query.kind) ? query.kind : "pco";
  const meta = changeMeta(kind);
  const [changes, codes, contracts, pcos] = await Promise.all([
    listChangeOrders(projectId, kind),
    listBudgetCodes(projectId),
    listContracts(projectId),
    listChangeOrders(projectId, "pco"),
  ]);
  const contractChoices =
    kind === "sco"
      ? contracts.filter((contract) => contract.contract_type === "subcontract")
      : contracts.filter((contract) => contract.contract_type === "prime");

  return (
    <div className="stack">
      <div>
        <p className="kicker">Changes</p>
        <h1>Change orders</h1>
        <p className="lede">Potential changes, requests, and the subcontract or prime change that follows. Each can post to a budget code.</p>
      </div>
      <div className="tabs">
        {CHANGE_KINDS.map((item) => (
          <Link
            key={item.kind}
            href={`/projects/${projectId}/change-orders?kind=${item.kind}`}
            className={item.kind === kind ? "active" : undefined}
          >
            {item.label}
          </Link>
        ))}
      </div>
      <section className="card">
        <table>
          <thead>
            <tr>
              <th>Number</th>
              <th>Description</th>
              <th>Status</th>
              <th>Budget code</th>
              <th>Amount</th>
              <th>Due</th>
            </tr>
          </thead>
          <tbody>
            {changes.map((change) => (
              <tr key={change.id}>
                <td>
                  <Link href={`/projects/${projectId}/change-orders/${kind}/${change.id}`}>{change.number}</Link>
                </td>
                <td>{change.description}</td>
                <td>
                  <Badge>{change.status}</Badge>
                </td>
                <td>{change.budget_code || "—"}</td>
                <td className="money">{money(change.amount)}</td>
                <td>{formatDate(change.due_date)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      {canEdit ? (
      <section className="card">
        <h2>New {meta.short.toLowerCase()}</h2>
        <form action={createChangeOrder} className="fields">
          <input type="hidden" name="projectId" value={projectId} />
          <input type="hidden" name="kind" value={kind} />
          <label className="wide">
            Description
            <input name="description" required />
          </label>
          <label>
            Status
            <select name="status" defaultValue="Draft">
              {CHANGE_STATUSES.map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>
          </label>
          <label>
            Amount
            <input name="amount" type="number" step="0.01" defaultValue={0} />
          </label>
          <label>
            Budget code
            <select name="budgetCodeId" defaultValue="">
              <option value="">None</option>
              {codes.map((code) => (
                <option key={code.id} value={code.id}>
                  {code.code} · {code.description}
                </option>
              ))}
            </select>
          </label>
          <label>
            Due date
            <input type="date" name="dueDate" />
          </label>
          {kind !== "pco" ? (
            <>
              <label>
                Contract
                <select name="contractId" required defaultValue="">
                  <option value="">Choose a contract</option>
                  {contractChoices.map((contract) => (
                    <option key={contract.id} value={contract.id}>
                      {contract.number} · {contract.company}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Potential change order
                <select name="sourcePcoId" defaultValue="">
                  <option value="">None</option>
                  {pcos.map((pco) => (
                    <option key={pco.id} value={pco.id}>
                      {pco.number} · {pco.description}
                    </option>
                  ))}
                </select>
              </label>
            </>
          ) : null}
          <div className="row-actions">
            <button type="submit">Create</button>
          </div>
        </form>
      </section>
      ) : (
        <ViewOnlyNote />
      )}
    </div>
  );
}
