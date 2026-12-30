create table projects (
  id text primary key,
  name text not null,
  number text not null,
  status text not null,
  location text not null default '',
  last_activity timestamptz not null default now()
);

create table budget_codes (
  id text primary key,
  project_id text not null references projects (id),
  code text not null,
  description text not null,
  original_budget numeric(14, 2) not null default 0,
  unique (project_id, code)
);

create table daily_reports (
  id text primary key,
  project_id text not null references projects (id),
  report_date date not null,
  status text not null,
  weather text not null default '',
  temp_high numeric(6, 1),
  temp_low numeric(6, 1),
  rainfall numeric(8, 2) not null default 0,
  snowfall numeric(8, 2) not null default 0,
  lost_productivity numeric(8, 2) not null default 0,
  notes text not null default '',
  unique (project_id, report_date)
);

create table daily_report_labor (
  id text primary key,
  report_id text not null references daily_reports (id) on delete cascade,
  company text not null,
  trade text not null default '',
  workers integer not null default 0,
  hours numeric(8, 2) not null default 0
);

create table daily_report_equipment (
  id text primary key,
  report_id text not null references daily_reports (id) on delete cascade,
  name text not null,
  quantity numeric(8, 2) not null default 1,
  hours numeric(8, 2) not null default 0
);

create table rfis (
  id text primary key,
  project_id text not null references projects (id),
  number text not null,
  subject text not null,
  status text not null,
  assignee text not null default '',
  due_date date,
  question text not null default '',
  answer text not null default '',
  unique (project_id, number)
);

create table rfi_comments (
  id text primary key,
  rfi_id text not null references rfis (id) on delete cascade,
  author text not null,
  body text not null,
  created_at timestamptz not null default now()
);

create table submittals (
  id text primary key,
  project_id text not null references projects (id),
  number text not null,
  revision text not null default '0',
  spec_section text not null default '',
  subject text not null,
  status text not null,
  due_date date,
  unique (project_id, number, revision)
);

create table submittal_documents (
  id text primary key,
  submittal_id text not null references submittals (id) on delete cascade,
  title text not null,
  notes text not null default ''
);

create table contracts (
  id text primary key,
  project_id text not null references projects (id),
  number text not null,
  description text not null default '',
  contract_type text not null,
  status text not null,
  company text not null,
  unique (project_id, number)
);

create table sov_lines (
  id text primary key,
  contract_id text not null references contracts (id) on delete cascade,
  item_no text not null,
  description text not null,
  quantity numeric(14, 3) not null default 0,
  unit text not null default '',
  unit_price numeric(14, 4) not null default 0,
  scheduled_value numeric(14, 2) not null default 0,
  budget_code_id text references budget_codes (id)
);

create table sov_links (
  prime_line_id text not null references sov_lines (id) on delete cascade,
  subcontract_line_id text not null references sov_lines (id) on delete cascade,
  primary key (prime_line_id, subcontract_line_id)
);

create table change_orders (
  id text primary key,
  project_id text not null references projects (id),
  kind text not null,
  number text not null,
  description text not null,
  status text not null,
  amount numeric(14, 2) not null default 0,
  budget_code_id text references budget_codes (id),
  contract_id text references contracts (id),
  source_pco_id text references change_orders (id),
  due_date date,
  unique (project_id, kind, number)
);

create index budget_codes_project_idx on budget_codes (project_id);
create index daily_reports_project_idx on daily_reports (project_id);
create index rfis_project_idx on rfis (project_id);
create index submittals_project_idx on submittals (project_id);
create index contracts_project_idx on contracts (project_id);
create index sov_lines_contract_idx on sov_lines (contract_id);
create index change_orders_project_idx on change_orders (project_id);
