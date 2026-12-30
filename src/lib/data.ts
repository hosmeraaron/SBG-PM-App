import { connection } from "next/server";
import { sql } from "./db";
import { asDate, asNumber } from "./format";
import type {
  BudgetCode,
  ChangeOrder,
  Contract,
  DailyReport,
  EquipmentRow,
  LaborRow,
  Project,
  Rfi,
  RfiComment,
  SovLine,
  Submittal,
  SubmittalDocument,
} from "./types";

async function ready() {
  await connection();
}

function mapProject(row: Record<string, unknown>): Project {
  return {
    id: String(row.id),
    name: String(row.name),
    number: String(row.number),
    status: String(row.status),
    location: String(row.location ?? ""),
    last_activity: String(row.last_activity ?? ""),
  };
}

function mapBudget(row: Record<string, unknown>): BudgetCode {
  return {
    id: String(row.id),
    project_id: String(row.project_id),
    code: String(row.code),
    description: String(row.description),
    original_budget: asNumber(row.original_budget),
  };
}

function mapReport(row: Record<string, unknown>): DailyReport {
  return {
    id: String(row.id),
    project_id: String(row.project_id),
    report_date: asDate(row.report_date),
    status: String(row.status),
    weather: String(row.weather ?? ""),
    temp_high: row.temp_high == null ? null : asNumber(row.temp_high),
    temp_low: row.temp_low == null ? null : asNumber(row.temp_low),
    rainfall: asNumber(row.rainfall),
    snowfall: asNumber(row.snowfall),
    lost_productivity: asNumber(row.lost_productivity),
    notes: String(row.notes ?? ""),
  };
}

function mapRfi(row: Record<string, unknown>): Rfi {
  return {
    id: String(row.id),
    project_id: String(row.project_id),
    number: String(row.number),
    subject: String(row.subject),
    status: String(row.status),
    assignee: String(row.assignee ?? ""),
    due_date: asDate(row.due_date),
    question: String(row.question ?? ""),
    answer: String(row.answer ?? ""),
  };
}

function mapSubmittal(row: Record<string, unknown>): Submittal {
  return {
    id: String(row.id),
    project_id: String(row.project_id),
    number: String(row.number),
    revision: String(row.revision),
    spec_section: String(row.spec_section ?? ""),
    subject: String(row.subject),
    status: String(row.status),
    due_date: asDate(row.due_date),
  };
}

function mapContract(row: Record<string, unknown>): Contract {
  return {
    id: String(row.id),
    project_id: String(row.project_id),
    number: String(row.number),
    description: String(row.description ?? ""),
    contract_type: String(row.contract_type),
    status: String(row.status),
    company: String(row.company),
  };
}

function mapSov(row: Record<string, unknown>): SovLine {
  return {
    id: String(row.id),
    contract_id: String(row.contract_id),
    item_no: String(row.item_no),
    description: String(row.description),
    quantity: asNumber(row.quantity),
    unit: String(row.unit ?? ""),
    unit_price: asNumber(row.unit_price),
    scheduled_value: asNumber(row.scheduled_value),
    budget_code_id: row.budget_code_id == null ? null : String(row.budget_code_id),
  };
}

function mapChange(row: Record<string, unknown>): ChangeOrder {
  return {
    id: String(row.id),
    project_id: String(row.project_id),
    kind: String(row.kind),
    number: String(row.number),
    description: String(row.description),
    status: String(row.status),
    amount: asNumber(row.amount),
    budget_code_id: row.budget_code_id == null ? null : String(row.budget_code_id),
    contract_id: row.contract_id == null ? null : String(row.contract_id),
    source_pco_id: row.source_pco_id == null ? null : String(row.source_pco_id),
    due_date: asDate(row.due_date),
  };
}

export async function listProjects(): Promise<Project[]> {
  await ready();
  const rows = await sql("select * from projects order by last_activity desc, name");
  return rows.map(mapProject);
}

export async function getProject(id: string): Promise<Project | null> {
  await ready();
  const rows = await sql("select * from projects where id = $1", [id]);
  return rows[0] ? mapProject(rows[0]) : null;
}

export async function projectCounts(projectId: string) {
  await ready();
  const [reports, rfis, submittals, contracts, budget, changes] = await Promise.all([
    sql<{ n: string }>("select count(*)::text as n from daily_reports where project_id = $1", [projectId]),
    sql<{ n: string }>(
      "select count(*)::text as n from rfis where project_id = $1 and status <> 'Closed'",
      [projectId],
    ),
    sql<{ n: string }>(
      "select count(*)::text as n from submittals where project_id = $1 and status not in ('Approved', 'Closed')",
      [projectId],
    ),
    sql<{ n: string }>("select count(*)::text as n from contracts where project_id = $1", [projectId]),
    sql<{ n: string }>(
      "select coalesce(sum(original_budget), 0)::text as n from budget_codes where project_id = $1",
      [projectId],
    ),
    sql<{ n: string }>(
      "select count(*)::text as n from change_orders where project_id = $1 and status not in ('Approved', 'Rejected')",
      [projectId],
    ),
  ]);
  return {
    dailyReports: asNumber(reports[0]?.n),
    openRfis: asNumber(rfis[0]?.n),
    openSubmittals: asNumber(submittals[0]?.n),
    contracts: asNumber(contracts[0]?.n),
    originalBudget: asNumber(budget[0]?.n),
    openChanges: asNumber(changes[0]?.n),
  };
}

export async function listDailyReports(projectId: string) {
  await ready();
  const rows = await sql(
    `select r.*,
      coalesce((select sum(hours) from daily_report_labor l where l.report_id = r.id), 0) as labor_hours,
      coalesce((select sum(hours) from daily_report_equipment e where e.report_id = r.id), 0) as equipment_hours
     from daily_reports r
     where r.project_id = $1
     order by r.report_date desc`,
    [projectId],
  );
  return rows.map((row) => ({
    ...mapReport(row),
    labor_hours: asNumber(row.labor_hours),
    equipment_hours: asNumber(row.equipment_hours),
  }));
}

export async function getDailyReport(projectId: string, id: string) {
  await ready();
  const rows = await sql("select * from daily_reports where project_id = $1 and id = $2", [projectId, id]);
  if (!rows[0]) return null;
  const labor = await sql("select * from daily_report_labor where report_id = $1 order by company, trade", [id]);
  const equipment = await sql("select * from daily_report_equipment where report_id = $1 order by name", [id]);
  return {
    report: mapReport(rows[0]),
    labor: labor.map(
      (row): LaborRow => ({
        id: String(row.id),
        report_id: String(row.report_id),
        company: String(row.company),
        trade: String(row.trade ?? ""),
        workers: asNumber(row.workers),
        hours: asNumber(row.hours),
      }),
    ),
    equipment: equipment.map(
      (row): EquipmentRow => ({
        id: String(row.id),
        report_id: String(row.report_id),
        name: String(row.name),
        quantity: asNumber(row.quantity),
        hours: asNumber(row.hours),
      }),
    ),
  };
}

export async function findDailyReportByDate(projectId: string, date: string) {
  await ready();
  const rows = await sql("select id from daily_reports where project_id = $1 and report_date = $2", [
    projectId,
    date,
  ]);
  return rows[0] ? String(rows[0].id) : null;
}

export async function listRfis(projectId: string) {
  await ready();
  const rows = await sql("select * from rfis where project_id = $1 order by number", [projectId]);
  return rows.map(mapRfi);
}

export async function getRfi(projectId: string, id: string) {
  await ready();
  const rows = await sql("select * from rfis where project_id = $1 and id = $2", [projectId, id]);
  if (!rows[0]) return null;
  const comments = await sql("select * from rfi_comments where rfi_id = $1 order by created_at", [id]);
  return {
    rfi: mapRfi(rows[0]),
    comments: comments.map(
      (row): RfiComment => ({
        id: String(row.id),
        rfi_id: String(row.rfi_id),
        author: String(row.author),
        body: String(row.body),
        created_at: String(row.created_at),
      }),
    ),
  };
}

export async function listSubmittals(projectId: string) {
  await ready();
  const rows = await sql("select * from submittals where project_id = $1 order by number, revision", [
    projectId,
  ]);
  return rows.map(mapSubmittal);
}

export async function getSubmittal(projectId: string, id: string) {
  await ready();
  const rows = await sql("select * from submittals where project_id = $1 and id = $2", [projectId, id]);
  if (!rows[0]) return null;
  const documents = await sql("select * from submittal_documents where submittal_id = $1 order by title", [id]);
  return {
    submittal: mapSubmittal(rows[0]),
    documents: documents.map(
      (row): SubmittalDocument => ({
        id: String(row.id),
        submittal_id: String(row.submittal_id),
        title: String(row.title),
        notes: String(row.notes ?? ""),
      }),
    ),
  };
}

export async function listBudgetCodes(projectId: string) {
  await ready();
  const rows = await sql("select * from budget_codes where project_id = $1 order by code", [projectId]);
  return rows.map(mapBudget);
}

export async function listContracts(projectId: string) {
  await ready();
  const rows = await sql(
    `select c.*, coalesce((select sum(scheduled_value) from sov_lines s where s.contract_id = c.id), 0) as scheduled_value
     from contracts c
     where c.project_id = $1
     order by case when c.contract_type = 'prime' then 0 else 1 end, c.number`,
    [projectId],
  );
  return rows.map((row) => ({ ...mapContract(row), scheduled_value: asNumber(row.scheduled_value) }));
}

export async function getContract(projectId: string, id: string) {
  await ready();
  const rows = await sql("select * from contracts where project_id = $1 and id = $2", [projectId, id]);
  if (!rows[0]) return null;
  const lines = await sql("select * from sov_lines where contract_id = $1 order by item_no", [id]);
  const links = await sql<{ prime_line_id: string; subcontract_line_id: string }>(
    `select l.prime_line_id, l.subcontract_line_id
     from sov_links l
     join sov_lines s on s.id = l.prime_line_id or s.id = l.subcontract_line_id
     where s.contract_id = $1`,
    [id],
  );
  return { contract: mapContract(rows[0]), lines: lines.map(mapSov), links };
}

export async function listProjectSov(projectId: string) {
  await ready();
  const rows = await sql(
    `select s.*, c.number as contract_number, c.contract_type, c.company, b.code as budget_code
     from sov_lines s
     join contracts c on c.id = s.contract_id
     left join budget_codes b on b.id = s.budget_code_id
     where c.project_id = $1
     order by c.contract_type, c.number, s.item_no`,
    [projectId],
  );
  return rows.map((row) => ({
    ...mapSov(row),
    contract_number: String(row.contract_number),
    contract_type: String(row.contract_type),
    company: String(row.company),
    budget_code: row.budget_code == null ? "" : String(row.budget_code),
  }));
}

export async function listChangeOrders(projectId: string, kind?: string) {
  await ready();
  const rows = kind
    ? await sql(
        `select co.*, b.code as budget_code, c.number as contract_number
         from change_orders co
         left join budget_codes b on b.id = co.budget_code_id
         left join contracts c on c.id = co.contract_id
         where co.project_id = $1 and co.kind = $2
         order by co.number`,
        [projectId, kind],
      )
    : await sql(
        `select co.*, b.code as budget_code, c.number as contract_number
         from change_orders co
         left join budget_codes b on b.id = co.budget_code_id
         left join contracts c on c.id = co.contract_id
         where co.project_id = $1
         order by co.kind, co.number`,
        [projectId],
      );
  return rows.map((row) => ({
    ...mapChange(row),
    budget_code: row.budget_code == null ? "" : String(row.budget_code),
    contract_number: row.contract_number == null ? "" : String(row.contract_number),
  }));
}

export async function getChangeOrder(projectId: string, id: string) {
  await ready();
  const rows = await sql("select * from change_orders where project_id = $1 and id = $2", [projectId, id]);
  return rows[0] ? mapChange(rows[0]) : null;
}

export type BudgetRow = BudgetCode & {
  commitments: number;
  pending_changes: number;
  approved_prime_changes: number;
};

export async function budgetSummary(projectId: string): Promise<BudgetRow[]> {
  await ready();
  const codes = await listBudgetCodes(projectId);
  const sov = await sql<{ budget_code_id: string; amount: string }>(
    `select s.budget_code_id, coalesce(sum(s.scheduled_value), 0)::text as amount
     from sov_lines s
     join contracts c on c.id = s.contract_id
     where c.project_id = $1 and c.contract_type = 'subcontract' and s.budget_code_id is not null
     group by s.budget_code_id`,
    [projectId],
  );
  const changes = await listChangeOrders(projectId);
  const sovByCode = new Map(sov.map((row) => [row.budget_code_id, asNumber(row.amount)]));

  return codes.map((code) => {
    const posted = changes.filter((change) => change.budget_code_id === code.id);
    const approvedSco = posted
      .filter((change) => change.kind === "sco" && change.status === "Approved")
      .reduce((sum, change) => sum + change.amount, 0);
    const approvedPrime = posted
      .filter((change) => change.kind === "prime" && change.status === "Approved")
      .reduce((sum, change) => sum + change.amount, 0);

    const open = posted.filter((change) => change.status !== "Approved" && change.status !== "Rejected");
    const openPcoIds = new Set(open.filter((change) => change.kind === "pco").map((change) => change.id));
    const pending = open
      .filter((change) => change.kind === "pco" || !change.source_pco_id || !openPcoIds.has(change.source_pco_id))
      .reduce((sum, change) => sum + change.amount, 0);

    return {
      ...code,
      commitments: (sovByCode.get(code.id) ?? 0) + approvedSco,
      pending_changes: pending,
      approved_prime_changes: approvedPrime,
    };
  });
}

export async function nextNumber(projectId: string, table: "rfis" | "submittals", prefix: string) {
  await ready();
  const rows = await sql<{ number: string }>(`select number from ${table} where project_id = $1`, [projectId]);
  const max = rows.reduce((current, row) => {
    const match = row.number.match(/(\d+)$/);
    return Math.max(current, match ? Number(match[1]) : 0);
  }, 0);
  return `${prefix}-${String(max + 1).padStart(3, "0")}`;
}
