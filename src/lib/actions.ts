"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { randomUUID } from "node:crypto";
import { sql } from "./db";
import { findDailyReportByDate, getProject, nextNumber } from "./data";
import { num, text } from "./format";
import { isChangeKind } from "./status";
import { requireEditor, viewerLabel } from "./viewer";

async function requireProject(projectId: string) {
  if (!projectId || !(await getProject(projectId))) throw new Error("Project not found.");
}

async function requireOwned(
  projectId: string,
  query: string,
  params: unknown[],
  message: string,
) {
  await requireProject(projectId);
  const rows = await sql<{ id: string }>(query, params);
  if (!rows[0]) throw new Error(message);
}

function id() {
  return randomUUID();
}

async function touch(projectId: string) {
  await sql("update projects set last_activity = now() where id = $1", [projectId]);
  revalidatePath("/");
  revalidatePath(`/projects/${projectId}`, "layout");
}

function projectPath(projectId: string, suffix = "") {
  return `/projects/${projectId}${suffix}`;
}

export async function createProject(form: FormData) {
  await requireEditor();
  const name = text(form, "name");
  const number = text(form, "number");
  if (!name || !number) throw new Error("Project name and number are required.");
  const projectId = id();
  await sql(
    "insert into projects (id, name, number, status, location) values ($1, $2, $3, $4, $5)",
    [projectId, name, number, text(form, "status") || "Preconstruction", text(form, "location")],
  );
  revalidatePath("/");
  redirect(projectPath(projectId));
}

export async function createDailyReport(form: FormData) {
  await requireEditor();
  const projectId = text(form, "projectId");
  const reportDate = text(form, "reportDate");
  if (!projectId || !reportDate) throw new Error("A report date is required.");
  await requireProject(projectId);
  const existing = await findDailyReportByDate(projectId, reportDate);
  if (existing) redirect(projectPath(projectId, `/daily-reports/${existing}`));
  const reportId = id();
  await sql(
    `insert into daily_reports (id, project_id, report_date, status, weather, notes)
     values ($1, $2, $3, 'Pending', '', '')`,
    [reportId, projectId, reportDate],
  );
  await touch(projectId);
  redirect(projectPath(projectId, `/daily-reports/${reportId}`));
}

export async function saveDailyReport(form: FormData) {
  await requireEditor();
  const projectId = text(form, "projectId");
  const reportId = text(form, "reportId");
  await requireOwned(
    projectId,
    "select id from daily_reports where id = $1 and project_id = $2",
    [reportId, projectId],
    "Daily report not found.",
  );
  await sql(
    `update daily_reports set
      status = $1, weather = $2, temp_high = $3, temp_low = $4,
      rainfall = $5, snowfall = $6, lost_productivity = $7, notes = $8
     where id = $9 and project_id = $10`,
    [
      text(form, "status"),
      text(form, "weather"),
      text(form, "tempHigh") === "" ? null : num(form, "tempHigh"),
      text(form, "tempLow") === "" ? null : num(form, "tempLow"),
      num(form, "rainfall"),
      num(form, "snowfall"),
      num(form, "lostProductivity"),
      text(form, "notes"),
      reportId,
      projectId,
    ],
  );
  await touch(projectId);
  redirect(projectPath(projectId, `/daily-reports/${reportId}`));
}

export async function addLabor(form: FormData) {
  await requireEditor();
  const projectId = text(form, "projectId");
  const reportId = text(form, "reportId");
  const company = text(form, "company");
  if (!company) throw new Error("Company is required.");
  await requireOwned(
    projectId,
    "select id from daily_reports where id = $1 and project_id = $2",
    [reportId, projectId],
    "Daily report not found.",
  );
  await sql(
    "insert into daily_report_labor (id, report_id, company, trade, workers, hours) values ($1, $2, $3, $4, $5, $6)",
    [id(), reportId, company, text(form, "trade"), Math.round(num(form, "workers")), num(form, "hours")],
  );
  await touch(projectId);
  redirect(projectPath(projectId, `/daily-reports/${reportId}`));
}

export async function addEquipment(form: FormData) {
  await requireEditor();
  const projectId = text(form, "projectId");
  const reportId = text(form, "reportId");
  const name = text(form, "name");
  if (!name) throw new Error("Equipment name is required.");
  await requireOwned(
    projectId,
    "select id from daily_reports where id = $1 and project_id = $2",
    [reportId, projectId],
    "Daily report not found.",
  );
  await sql(
    "insert into daily_report_equipment (id, report_id, name, quantity, hours) values ($1, $2, $3, $4, $5)",
    [id(), reportId, name, num(form, "quantity") || 1, num(form, "hours")],
  );
  await touch(projectId);
  redirect(projectPath(projectId, `/daily-reports/${reportId}`));
}

export async function createRfi(form: FormData) {
  await requireEditor();
  const projectId = text(form, "projectId");
  const subject = text(form, "subject");
  if (!subject) throw new Error("Subject is required.");
  await requireProject(projectId);
  const rfiId = id();
  const number = text(form, "number") || (await nextNumber(projectId, "rfis", "RFI"));
  await sql(
    `insert into rfis (id, project_id, number, subject, status, assignee, due_date, question, answer)
     values ($1, $2, $3, $4, $5, $6, $7, $8, '')`,
    [
      rfiId,
      projectId,
      number,
      subject,
      text(form, "status") || "Open",
      text(form, "assignee"),
      text(form, "dueDate") || null,
      text(form, "question"),
    ],
  );
  await touch(projectId);
  redirect(projectPath(projectId, `/rfis/${rfiId}`));
}

export async function saveRfi(form: FormData) {
  await requireEditor();
  const projectId = text(form, "projectId");
  const rfiId = text(form, "rfiId");
  await requireOwned(
    projectId,
    "select id from rfis where id = $1 and project_id = $2",
    [rfiId, projectId],
    "RFI not found.",
  );
  await sql(
    `update rfis set subject = $1, status = $2, assignee = $3, due_date = $4, question = $5, answer = $6
     where id = $7 and project_id = $8`,
    [
      text(form, "subject"),
      text(form, "status"),
      text(form, "assignee"),
      text(form, "dueDate") || null,
      text(form, "question"),
      text(form, "answer"),
      rfiId,
      projectId,
    ],
  );
  await touch(projectId);
  redirect(projectPath(projectId, `/rfis/${rfiId}`));
}

export async function addRfiComment(form: FormData) {
  const viewer = await requireEditor();
  const projectId = text(form, "projectId");
  const rfiId = text(form, "rfiId");
  const body = text(form, "body");
  if (!body) throw new Error("Comment is required.");
  await requireOwned(
    projectId,
    "select id from rfis where id = $1 and project_id = $2",
    [rfiId, projectId],
    "RFI not found.",
  );
  await sql("insert into rfi_comments (id, rfi_id, author, body) values ($1, $2, $3, $4)", [
    id(),
    rfiId,
    viewerLabel(viewer),
    body,
  ]);
  await touch(projectId);
  redirect(projectPath(projectId, `/rfis/${rfiId}`));
}

export async function createSubmittal(form: FormData) {
  await requireEditor();
  const projectId = text(form, "projectId");
  const subject = text(form, "subject");
  if (!subject) throw new Error("Subject is required.");
  await requireProject(projectId);
  const submittalId = id();
  const number = text(form, "number") || (await nextNumber(projectId, "submittals", "SUB"));
  await sql(
    `insert into submittals (id, project_id, number, revision, spec_section, subject, status, due_date)
     values ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [
      submittalId,
      projectId,
      number,
      text(form, "revision") || "0",
      text(form, "specSection"),
      subject,
      text(form, "status") || "Open",
      text(form, "dueDate") || null,
    ],
  );
  await touch(projectId);
  redirect(projectPath(projectId, `/submittals/${submittalId}`));
}

export async function saveSubmittal(form: FormData) {
  await requireEditor();
  const projectId = text(form, "projectId");
  const submittalId = text(form, "submittalId");
  await requireOwned(
    projectId,
    "select id from submittals where id = $1 and project_id = $2",
    [submittalId, projectId],
    "Submittal not found.",
  );
  await sql(
    `update submittals set revision = $1, spec_section = $2, subject = $3, status = $4, due_date = $5
     where id = $6 and project_id = $7`,
    [
      text(form, "revision") || "0",
      text(form, "specSection"),
      text(form, "subject"),
      text(form, "status"),
      text(form, "dueDate") || null,
      submittalId,
      projectId,
    ],
  );
  await touch(projectId);
  redirect(projectPath(projectId, `/submittals/${submittalId}`));
}

export async function addSubmittalDocument(form: FormData) {
  await requireEditor();
  const projectId = text(form, "projectId");
  const submittalId = text(form, "submittalId");
  const title = text(form, "title");
  if (!title) throw new Error("Document title is required.");
  await requireOwned(
    projectId,
    "select id from submittals where id = $1 and project_id = $2",
    [submittalId, projectId],
    "Submittal not found.",
  );
  await sql("insert into submittal_documents (id, submittal_id, title, notes) values ($1, $2, $3, $4)", [
    id(),
    submittalId,
    title,
    text(form, "notes"),
  ]);
  await touch(projectId);
  redirect(projectPath(projectId, `/submittals/${submittalId}`));
}

export async function createBudgetCode(form: FormData) {
  await requireEditor();
  const projectId = text(form, "projectId");
  const code = text(form, "code");
  const description = text(form, "description");
  if (!code || !description) throw new Error("Budget code and description are required.");
  await requireProject(projectId);
  await sql(
    "insert into budget_codes (id, project_id, code, description, original_budget) values ($1, $2, $3, $4, $5)",
    [id(), projectId, code, description, num(form, "originalBudget")],
  );
  await touch(projectId);
  redirect(projectPath(projectId, "/budget"));
}

export async function saveBudgetCode(form: FormData) {
  await requireEditor();
  const projectId = text(form, "projectId");
  await requireOwned(
    projectId,
    "select id from budget_codes where id = $1 and project_id = $2",
    [text(form, "budgetCodeId"), projectId],
    "Budget code not found.",
  );
  await sql(
    "update budget_codes set description = $1, original_budget = $2 where id = $3 and project_id = $4",
    [text(form, "description"), num(form, "originalBudget"), text(form, "budgetCodeId"), projectId],
  );
  await touch(projectId);
  redirect(projectPath(projectId, "/budget"));
}

export async function createContract(form: FormData) {
  await requireEditor();
  const projectId = text(form, "projectId");
  const number = text(form, "number");
  const company = text(form, "company");
  const contractType = text(form, "contractType");
  if (!number || !company) throw new Error("Contract number and company are required.");
  if (contractType !== "prime" && contractType !== "subcontract") {
    throw new Error("Contract type must be prime or subcontract.");
  }
  await requireProject(projectId);
  const contractId = id();
  await sql(
    `insert into contracts (id, project_id, number, description, contract_type, status, company)
     values ($1, $2, $3, $4, $5, $6, $7)`,
    [
      contractId,
      projectId,
      number,
      text(form, "description"),
      contractType,
      text(form, "status") || "Draft",
      company,
    ],
  );
  await touch(projectId);
  redirect(projectPath(projectId, `/contracts/${contractId}`));
}

export async function saveContract(form: FormData) {
  await requireEditor();
  const projectId = text(form, "projectId");
  const contractId = text(form, "contractId");
  await requireOwned(
    projectId,
    "select id from contracts where id = $1 and project_id = $2",
    [contractId, projectId],
    "Contract not found.",
  );
  await sql(
    `update contracts set description = $1, status = $2, company = $3
     where id = $4 and project_id = $5`,
    [text(form, "description"), text(form, "status"), text(form, "company"), contractId, projectId],
  );
  await touch(projectId);
  redirect(projectPath(projectId, `/contracts/${contractId}`));
}

export async function addSovLine(form: FormData) {
  await requireEditor();
  const projectId = text(form, "projectId");
  const contractId = text(form, "contractId");
  const description = text(form, "description");
  if (!description) throw new Error("Description is required.");
  const quantity = num(form, "quantity");
  const unitPrice = num(form, "unitPrice");
  const scheduled = text(form, "scheduledValue") === "" ? quantity * unitPrice : num(form, "scheduledValue");
  const contracts = await sql<{ contract_type: string }>(
    "select contract_type from contracts where id = $1 and project_id = $2",
    [contractId, projectId],
  );
  if (!contracts[0]) throw new Error("Contract not found.");
  const budgetCodeId = text(form, "budgetCodeId") || null;
  if (contracts[0].contract_type === "subcontract" && !budgetCodeId) {
    throw new Error("A subcontract schedule-of-values line needs a budget code.");
  }
  if (budgetCodeId) {
    await requireOwned(
      projectId,
      "select id from budget_codes where id = $1 and project_id = $2",
      [budgetCodeId, projectId],
      "Budget code not found.",
    );
  }
  await sql(
    `insert into sov_lines
      (id, contract_id, item_no, description, quantity, unit, unit_price, scheduled_value, budget_code_id)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
    [
      id(),
      contractId,
      text(form, "itemNo") || "1",
      description,
      quantity,
      text(form, "unit"),
      unitPrice,
      scheduled,
      budgetCodeId,
    ],
  );
  await touch(projectId);
  redirect(projectPath(projectId, `/contracts/${contractId}`));
}

export async function saveSovLine(form: FormData) {
  await requireEditor();
  const projectId = text(form, "projectId");
  const contractId = text(form, "contractId");
  const lineId = text(form, "lineId");
  const quantity = num(form, "quantity");
  const unitPrice = num(form, "unitPrice");
  const scheduled = text(form, "scheduledValue") === "" ? quantity * unitPrice : num(form, "scheduledValue");
  await requireOwned(
    projectId,
    `select s.id from sov_lines s
     join contracts c on c.id = s.contract_id
     where s.id = $1 and c.id = $2 and c.project_id = $3`,
    [lineId, contractId, projectId],
    "Schedule line not found.",
  );
  const budgetCodeId = text(form, "budgetCodeId") || null;
  if (budgetCodeId) {
    await requireOwned(
      projectId,
      "select id from budget_codes where id = $1 and project_id = $2",
      [budgetCodeId, projectId],
      "Budget code not found.",
    );
  }
  await sql(
    `update sov_lines set
      item_no = $1, description = $2, quantity = $3, unit = $4, unit_price = $5,
      scheduled_value = $6, budget_code_id = $7
     where id = $8 and contract_id = $9`,
    [
      text(form, "itemNo"),
      text(form, "description"),
      quantity,
      text(form, "unit"),
      unitPrice,
      scheduled,
      budgetCodeId,
      lineId,
      contractId,
    ],
  );
  await touch(projectId);
  redirect(projectPath(projectId, `/contracts/${contractId}`));
}

export async function setPrimeLinks(form: FormData) {
  await requireEditor();
  const projectId = text(form, "projectId");
  const contractId = text(form, "contractId");
  const primeLineId = text(form, "primeLineId");
  const selected = form.getAll("subLineId").map((value) => String(value));
  const prime = await sql<{ id: string }>(
    `select s.id from sov_lines s
     join contracts c on c.id = s.contract_id
     where s.id = $1 and c.id = $2 and c.project_id = $3 and c.contract_type = 'prime'`,
    [primeLineId, contractId, projectId],
  );
  if (!prime[0]) throw new Error("Prime schedule line not found.");
  await sql("delete from sov_links where prime_line_id = $1", [primeLineId]);
  for (const subLineId of selected) {
    const sub = await sql<{ id: string }>(
      `select s.id from sov_lines s
       join contracts c on c.id = s.contract_id
       where s.id = $1 and c.project_id = $2 and c.contract_type = 'subcontract'`,
      [subLineId, projectId],
    );
    if (!sub[0]) throw new Error("Subcontract schedule line not found.");
    await sql("insert into sov_links (prime_line_id, subcontract_line_id) values ($1, $2)", [
      primeLineId,
      subLineId,
    ]);
  }
  await touch(projectId);
  redirect(projectPath(projectId, `/contracts/${contractId}`));
}

export async function createChangeOrder(form: FormData) {
  await requireEditor();
  const projectId = text(form, "projectId");
  const kind = text(form, "kind");
  if (!isChangeKind(kind)) throw new Error("Unknown change order type.");
  const description = text(form, "description");
  if (!description) throw new Error("Description is required.");
  await requireProject(projectId);
  const changeId = id();
  const existing = await sql<{ number: string }>(
    "select number from change_orders where project_id = $1 and kind = $2",
    [projectId, kind],
  );
  const max = existing.reduce((current, row) => {
    const match = row.number.match(/(\d+)$/);
    return Math.max(current, match ? Number(match[1]) : 0);
  }, 0);
  const prefix = kind === "pco" ? "PCO" : kind === "cor" ? "COR" : kind === "sco" ? "SCO" : "PCCO";
  const number = text(form, "number") || `${prefix}-${String(max + 1).padStart(3, "0")}`;
  const contractId = text(form, "contractId") || null;
  if ((kind === "sco" || kind === "prime" || kind === "cor") && !contractId) {
    throw new Error("This change order needs a contract.");
  }
  if (contractId) {
    await requireOwned(
      projectId,
      "select id from contracts where id = $1 and project_id = $2",
      [contractId, projectId],
      "Contract not found.",
    );
  }
  const budgetCodeId = text(form, "budgetCodeId") || null;
  if (budgetCodeId) {
    await requireOwned(
      projectId,
      "select id from budget_codes where id = $1 and project_id = $2",
      [budgetCodeId, projectId],
      "Budget code not found.",
    );
  }
  const sourcePcoId = kind === "pco" ? null : text(form, "sourcePcoId") || null;
  if (sourcePcoId) {
    await requireOwned(
      projectId,
      "select id from change_orders where id = $1 and project_id = $2 and kind = 'pco'",
      [sourcePcoId, projectId],
      "Potential change order not found.",
    );
  }
  await sql(
    `insert into change_orders
      (id, project_id, kind, number, description, status, amount, budget_code_id, contract_id, source_pco_id, due_date)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
    [
      changeId,
      projectId,
      kind,
      number,
      description,
      text(form, "status") || "Draft",
      num(form, "amount"),
      budgetCodeId,
      contractId,
      sourcePcoId,
      text(form, "dueDate") || null,
    ],
  );
  await touch(projectId);
  redirect(projectPath(projectId, `/change-orders/${kind}/${changeId}`));
}

export async function saveChangeOrder(form: FormData) {
  await requireEditor();
  const projectId = text(form, "projectId");
  const changeId = text(form, "changeId");
  const kind = text(form, "kind");
  await requireOwned(
    projectId,
    "select id from change_orders where id = $1 and project_id = $2 and kind = $3",
    [changeId, projectId, kind],
    "Change order not found.",
  );
  const contractId = text(form, "contractId") || null;
  if (contractId) {
    await requireOwned(
      projectId,
      "select id from contracts where id = $1 and project_id = $2",
      [contractId, projectId],
      "Contract not found.",
    );
  }
  const budgetCodeId = text(form, "budgetCodeId") || null;
  if (budgetCodeId) {
    await requireOwned(
      projectId,
      "select id from budget_codes where id = $1 and project_id = $2",
      [budgetCodeId, projectId],
      "Budget code not found.",
    );
  }
  const sourcePcoId = kind === "pco" ? null : text(form, "sourcePcoId") || null;
  if (sourcePcoId) {
    await requireOwned(
      projectId,
      "select id from change_orders where id = $1 and project_id = $2 and kind = 'pco'",
      [sourcePcoId, projectId],
      "Potential change order not found.",
    );
  }
  await sql(
    `update change_orders set
      description = $1, status = $2, amount = $3, budget_code_id = $4,
      contract_id = $5, source_pco_id = $6, due_date = $7
     where id = $8 and project_id = $9`,
    [
      text(form, "description"),
      text(form, "status"),
      num(form, "amount"),
      budgetCodeId,
      contractId,
      sourcePcoId,
      text(form, "dueDate") || null,
      changeId,
      projectId,
    ],
  );
  await touch(projectId);
  redirect(projectPath(projectId, `/change-orders/${kind}/${changeId}`));
}
