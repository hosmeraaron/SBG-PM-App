import Link from "next/link";
import { Badge } from "@/components/badge";
import { ViewOnlyNote } from "@/components/view-only";
import { createContract } from "@/lib/actions";
import { listContracts } from "@/lib/data";
import { money } from "@/lib/format";
import { CONTRACT_STATUSES } from "@/lib/status";
import { editorState } from "@/lib/viewer";

export default async function ContractsPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { canEdit } = await editorState();
  const { projectId } = await params;
  const contracts = await listContracts(projectId);

  return (
    <div className="stack">
      <div>
        <p className="kicker">Agreements</p>
        <h1>Contracts</h1>
        <p className="lede">Prime contracts and subcontracts, each with a schedule of values.</p>
      </div>
      <section className="card">
        <table>
          <thead>
            <tr>
              <th>Number</th>
              <th>Type</th>
              <th>Company</th>
              <th>Status</th>
              <th>Scheduled value</th>
            </tr>
          </thead>
          <tbody>
            {contracts.map((contract) => (
              <tr key={contract.id}>
                <td>
                  <Link href={`/projects/${projectId}/contracts/${contract.id}`}>{contract.number}</Link>
                  <div className="muted">{contract.description}</div>
                </td>
                <td>{contract.contract_type === "prime" ? "Prime" : "Subcontract"}</td>
                <td>{contract.company}</td>
                <td>
                  <Badge>{contract.status}</Badge>
                </td>
                <td className="money">{money(contract.scheduled_value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      {canEdit ? (
      <section className="card">
        <h2>New contract</h2>
        <form action={createContract} className="fields">
          <input type="hidden" name="projectId" value={projectId} />
          <label>
            Number
            <input name="number" required />
          </label>
          <label>
            Company
            <input name="company" required />
          </label>
          <label>
            Type
            <select name="contractType" defaultValue="subcontract">
              <option value="prime">Prime</option>
              <option value="subcontract">Subcontract</option>
            </select>
          </label>
          <label>
            Status
            <select name="status" defaultValue="Draft">
              {CONTRACT_STATUSES.map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>
          </label>
          <label className="wide">
            Description
            <input name="description" />
          </label>
          <div className="row-actions">
            <button type="submit">Create contract</button>
          </div>
        </form>
      </section>
      ) : (
        <ViewOnlyNote />
      )}
    </div>
  );
}
