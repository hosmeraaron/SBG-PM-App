export type Project = {
  id: string;
  name: string;
  number: string;
  status: string;
  location: string;
  last_activity: string;
};

export type BudgetCode = {
  id: string;
  project_id: string;
  code: string;
  description: string;
  original_budget: number;
};

export type DailyReport = {
  id: string;
  project_id: string;
  report_date: string;
  status: string;
  weather: string;
  temp_high: number | null;
  temp_low: number | null;
  rainfall: number;
  snowfall: number;
  lost_productivity: number;
  notes: string;
};

export type LaborRow = {
  id: string;
  report_id: string;
  company: string;
  trade: string;
  workers: number;
  hours: number;
};

export type EquipmentRow = {
  id: string;
  report_id: string;
  name: string;
  quantity: number;
  hours: number;
};

export type Rfi = {
  id: string;
  project_id: string;
  number: string;
  subject: string;
  status: string;
  assignee: string;
  due_date: string;
  question: string;
  answer: string;
};

export type RfiComment = {
  id: string;
  rfi_id: string;
  author: string;
  body: string;
  created_at: string;
};

export type Submittal = {
  id: string;
  project_id: string;
  number: string;
  revision: string;
  spec_section: string;
  subject: string;
  status: string;
  due_date: string;
};

export type SubmittalDocument = {
  id: string;
  submittal_id: string;
  title: string;
  notes: string;
};

export type Contract = {
  id: string;
  project_id: string;
  number: string;
  description: string;
  contract_type: string;
  status: string;
  company: string;
};

export type SovLine = {
  id: string;
  contract_id: string;
  item_no: string;
  description: string;
  quantity: number;
  unit: string;
  unit_price: number;
  scheduled_value: number;
  budget_code_id: string | null;
};

export type ChangeOrder = {
  id: string;
  project_id: string;
  kind: string;
  number: string;
  description: string;
  status: string;
  amount: number;
  budget_code_id: string | null;
  contract_id: string | null;
  source_pco_id: string | null;
  due_date: string;
};
