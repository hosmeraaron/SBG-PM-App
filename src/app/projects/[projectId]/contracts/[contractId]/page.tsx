import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewOnlyNote } from "@/components/view-only";
import { addSovLine, saveContract, saveSovLine, setPrimeLinks } from "@/lib/actions";
import { getContract, listBudgetCodes, listProjectSov } from "@/lib/data";
import { moneyExact } from "@/lib/format";
import { CONTRACT_STATUSES } from "@/lib/status";
import { editorState } from "@/lib/viewer";

export default async function ContractPage({
  params,
}: {
  params: Promise<{ projectId: string; contractId: string }>;
}) {
  const { canEdit } = await editorState();
  const { projectId, contractId } = await params;
  const [data, codes, allLines] = await Promise.all([
    getContract(projectId, contractId),
    listBudgetCodes(projectId),
    listProjectSov(projectId),
  ]);
  if (!data) notFound();
  const { contract, lines, links } = data;
  const isPrime = contract.contract_type === "prime";
  const subLines = allLines.filter((line) => line.contract_type === "subcontract");
  const codeName = (id: string | null) => codes.find((code) => code.id === id)?.code ?? "—";

  return (
    <div className="stack">
      <div>
        <h1>
          {contract.number} · {isPrime ? "Prime" : "Subcontract"}
        </h1>
        <p className="lede">{contract.company}</p>
      </div>
      {canEdit ? null : <ViewOnlyNote />}
      <form action={saveContract} className="card fields">
        <fieldset className="edit-fields" disabled={!canEdit}>
        <input type="hidden" name="projectId" value={projectId} />
        <input type="hidden" name="contractId" value={contractId} />
        <label>
          Company
          <input name="company" defaultValue={contract.company} required />
        </label>
        <label>
          Status
          <select name="status" defaultValue={contract.status}>
            {CONTRACT_STATUSES.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>
        </label>
        <label className="wide">
          Description
          <input name="description" defaultValue={contract.description} />
        </label>
        {canEdit ? (
        <div className="row-actions">
          <button type="submit">Save contract</button>
        </div>
        ) : null}
        </fieldset>
      </form>

      <section className="card">
        <h2>Schedule of values</h2>
        <p className="muted">
          {isPrime
            ? "Prime lines can carry a budget code, and each line can also link directly to one or more subcontract lines."
            : "Each subcontract line is coded to a budget code. That code is the join to the budget and to prime lines on the same code."}
        </p>
        {lines.map((line) => {
          const linkedIds = new Set(
            links.filter((link) => link.prime_line_id === line.id).map((link) => link.subcontract_line_id),
          );
          const linkedFrom = links
            .filter((link) => link.subcontract_line_id === line.id)
            .map((link) => allLines.find((item) => item.id === link.prime_line_id))
            .filter(Boolean);
          return (
            <div key={line.id} style={{ marginTop: 16 }}>
              <form action={saveSovLine} className="fields">
                <fieldset className="edit-fields" disabled={!canEdit}>
                <input type="hidden" name="projectId" value={projectId} />
                <input type="hidden" name="contractId" value={contractId} />
                <input type="hidden" name="lineId" value={line.id} />
                <label>
                  Item
                  <input name="itemNo" defaultValue={line.item_no} />
                </label>
                <label>
                  Description
                  <input name="description" defaultValue={line.description} />
                </label>
                <label>
                  Quantity
                  <input name="quantity" type="number" step="0.001" defaultValue={line.quantity} />
                </label>
                <label>
                  Unit
                  <input name="unit" defaultValue={line.unit} />
                </label>
                <label>
                  Unit price
                  <input name="unitPrice" type="number" step="0.0001" defaultValue={line.unit_price} />
                </label>
                <label>
                  Scheduled value
                  <input name="scheduledValue" type="number" step="0.01" defaultValue={line.scheduled_value} />
                </label>
                <label>
                  Budget code
                  <select name="budgetCodeId" defaultValue={line.budget_code_id ?? ""}>
                    <option value="">None</option>
                    {codes.map((code) => (
                      <option key={code.id} value={code.id}>
                        {code.code} · {code.description}
                      </option>
                    ))}
                  </select>
                </label>
                {canEdit ? (
                <div className="row-actions">
                  <button type="submit">Save line</button>
                </div>
                ) : null}
                </fieldset>
              </form>
              {isPrime && canEdit ? (
                <form action={setPrimeLinks} style={{ marginTop: 8 }}>
                  <input type="hidden" name="projectId" value={projectId} />
                  <input type="hidden" name="contractId" value={contractId} />
                  <input type="hidden" name="primeLineId" value={line.id} />
                  <p className="muted">Direct subcontract links for item {line.item_no}</p>
                  <div className="check-list">
                    {subLines.map((sub) => (
                      <label key={sub.id}>
                        <input
                          type="checkbox"
                          name="subLineId"
                          value={sub.id}
                          defaultChecked={linkedIds.has(sub.id)}
                        />
                        {sub.contract_number} · {sub.item_no} · {sub.description} · {moneyExact(sub.scheduled_value)}
                      </label>
                    ))}
                  </div>
                  <button type="submit" className="secondary">
                    Save links
                  </button>
                </form>
              ) : (
                <p className="muted">
                  Budget code {codeName(line.budget_code_id)}
                  {linkedFrom.length > 0
                    ? ` · Linked from prime ${linkedFrom
                        .map((item) => `${item?.contract_number} item ${item?.item_no}`)
                        .join(", ")}`
                    : ""}
                </p>
              )}
            </div>
          );
        })}
      </section>

      {canEdit ? (
      <section className="card">
        <h2>Add schedule line</h2>
        <form action={addSovLine} className="fields">
          <input type="hidden" name="projectId" value={projectId} />
          <input type="hidden" name="contractId" value={contractId} />
          <label>
            Item
            <input name="itemNo" />
          </label>
          <label>
            Description
            <input name="description" required />
          </label>
          <label>
            Quantity
            <input name="quantity" type="number" step="0.001" defaultValue={1} />
          </label>
          <label>
            Unit
            <input name="unit" defaultValue="LS" />
          </label>
          <label>
            Unit price
            <input name="unitPrice" type="number" step="0.01" defaultValue={0} />
          </label>
          <label>
            Scheduled value
            <input name="scheduledValue" type="number" step="0.01" />
          </label>
          <label>
            Budget code
            <select name="budgetCodeId" defaultValue="" required={!isPrime}>
              <option value="">{isPrime ? "None" : "Choose a code"}</option>
              {codes.map((code) => (
                <option key={code.id} value={code.id}>
                  {code.code} · {code.description}
                </option>
              ))}
            </select>
          </label>
          <div className="row-actions">
            <button type="submit">Add line</button>
          </div>
        </form>
      </section>
      ) : null}
      <p>
        <Link href={`/projects/${projectId}/contracts`}>Back to contracts</Link>
      </p>
    </div>
  );
}
