import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewOnlyNote } from "@/components/view-only";
import { saveChangeOrder } from "@/lib/actions";
import { getChangeOrder, listBudgetCodes, listChangeOrders, listContracts } from "@/lib/data";
import { CHANGE_STATUSES, changeMeta, isChangeKind } from "@/lib/status";
import { editorState } from "@/lib/viewer";

export default async function ChangeOrderPage({
  params,
}: {
  params: Promise<{ projectId: string; kind: string; changeId: string }>;
}) {
  const { canEdit } = await editorState();
  const { projectId, kind, changeId } = await params;
  if (!isChangeKind(kind)) notFound();
  const [change, codes, contracts, pcos] = await Promise.all([
    getChangeOrder(projectId, changeId),
    listBudgetCodes(projectId),
    listContracts(projectId),
    listChangeOrders(projectId, "pco"),
  ]);
  if (!change || change.kind !== kind) notFound();
  const meta = changeMeta(kind);
  const contractChoices =
    kind === "sco"
      ? contracts.filter((contract) => contract.contract_type === "subcontract")
      : kind === "pco"
        ? contracts
        : contracts.filter((contract) => contract.contract_type === "prime");

  return (
    <div className="stack">
      <div>
        <h1>{change.number}</h1>
        <p className="lede">{meta.short}</p>
      </div>
      {canEdit ? null : <ViewOnlyNote />}
      <form action={saveChangeOrder} className="card fields">
        <fieldset className="edit-fields" disabled={!canEdit}>
        <input type="hidden" name="projectId" value={projectId} />
        <input type="hidden" name="changeId" value={changeId} />
        <input type="hidden" name="kind" value={kind} />
        <label className="wide">
          Description
          <input name="description" defaultValue={change.description} required />
        </label>
        <label>
          Status
          <select name="status" defaultValue={change.status}>
            {CHANGE_STATUSES.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>
        </label>
        <label>
          Amount
          <input name="amount" type="number" step="0.01" defaultValue={change.amount} />
        </label>
        <label>
          Budget code
          <select name="budgetCodeId" defaultValue={change.budget_code_id ?? ""}>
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
          <input type="date" name="dueDate" defaultValue={change.due_date} />
        </label>
        {kind !== "pco" ? (
          <>
            <label>
              Contract
              <select name="contractId" defaultValue={change.contract_id ?? ""}>
                <option value="">None</option>
                {contractChoices.map((contract) => (
                  <option key={contract.id} value={contract.id}>
                    {contract.number} · {contract.company}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Potential change order
              <select name="sourcePcoId" defaultValue={change.source_pco_id ?? ""}>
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
        {canEdit ? (
        <div className="row-actions">
          <button type="submit">Save</button>
        </div>
        ) : null}
        </fieldset>
      </form>
      <p>
        <Link href={`/projects/${projectId}/change-orders?kind=${kind}`}>Back to {meta.label.toLowerCase()}</Link>
      </p>
    </div>
  );
}
