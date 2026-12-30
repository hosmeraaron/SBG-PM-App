-- Sample jobs only. Names, amounts, and record text are invented for this first version.

insert into projects (id, name, number, status, location, last_activity) values
  ('proj-oakridge', 'Oakridge Elementary Site Work', 'OR-2401', 'Construction', 'Oakridge', '2026-12-18T16:40:00Z'),
  ('proj-bayfront', 'Bayfront Parking Lot Rebuild', 'BF-2408', 'Preconstruction', 'Bayfront', '2026-12-12T09:15:00Z');

insert into budget_codes (id, project_id, code, description, original_budget) values
  ('bc-or-01100', 'proj-oakridge', '01-100', 'General conditions', 85000),
  ('bc-or-02100', 'proj-oakridge', '02-100', 'Site clearing', 120000),
  ('bc-or-02200', 'proj-oakridge', '02-200', 'Earthwork', 640000),
  ('bc-or-02300', 'proj-oakridge', '02-300', 'Storm drain', 310000),
  ('bc-or-03100', 'proj-oakridge', '03-100', 'Concrete flatwork', 275000),
  ('bc-bf-02200', 'proj-bayfront', '02-200', 'Earthwork', 180000),
  ('bc-bf-02700', 'proj-bayfront', '02-700', 'Asphalt paving', 240000);

insert into daily_reports (
  id, project_id, report_date, status, weather, temp_high, temp_low, rainfall, snowfall, lost_productivity, notes
) values
  ('dr-or-1216', 'proj-oakridge', '2026-12-16', 'Approved', 'Clear', 62, 44, 0, 0, 0, 'Mass grading on the north pad. Survey stakes checked before lunch.'),
  ('dr-or-1217', 'proj-oakridge', '2026-12-17', 'Ready for Review', 'Light rain', 58, 46, 0.35, 0, 2, 'Rain slowed the haul. Crew shifted to storm drain trench after 1 p.m.'),
  ('dr-or-1218', 'proj-oakridge', '2026-12-18', 'Pending', 'Overcast', 57, 45, 0.1, 0, 0, 'Pipe crew set two structures. Concrete crew formed the west walk.');

insert into daily_report_labor (id, report_id, company, trade, workers, hours) values
  ('lab-1216-a', 'dr-or-1216', 'South Bay Grading', 'Operator', 4, 36),
  ('lab-1216-b', 'dr-or-1216', 'Ridge Earthworks', 'Laborer', 6, 48),
  ('lab-1217-a', 'dr-or-1217', 'South Bay Grading', 'Operator', 3, 22),
  ('lab-1217-b', 'dr-or-1217', 'Ridge Earthworks', 'Pipe crew', 5, 30),
  ('lab-1218-a', 'dr-or-1218', 'Ridge Earthworks', 'Pipe crew', 5, 40),
  ('lab-1218-b', 'dr-or-1218', 'Harbor Concrete', 'Finisher', 4, 32);

insert into daily_report_equipment (id, report_id, name, quantity, hours) values
  ('eq-1216-a', 'dr-or-1216', 'Excavator', 2, 16),
  ('eq-1216-b', 'dr-or-1216', 'Dozer', 1, 8),
  ('eq-1217-a', 'dr-or-1217', 'Excavator', 1, 6),
  ('eq-1217-b', 'dr-or-1217', 'Dump truck', 3, 15),
  ('eq-1218-a', 'dr-or-1218', 'Excavator', 1, 8),
  ('eq-1218-b', 'dr-or-1218', 'Loader', 1, 7);

insert into rfis (id, project_id, number, subject, status, assignee, due_date, question, answer) values
  ('rfi-or-001', 'proj-oakridge', 'RFI-001', 'North pad subgrade elevation', 'Open', 'Jordan Hale', '2026-12-22', 'The civil sheet shows finish grade 2 inches above the geotech note at the north pad. Which elevation should the crew hold?', ''),
  ('rfi-or-002', 'proj-oakridge', 'RFI-002', 'Storm drain cleanout spacing', 'Closed', 'Morgan Ellis', '2026-12-10', 'Confirm cleanout spacing on the east storm line where the drawing and the spec disagree.', 'Use the specification: cleanouts at 100 feet and at each change of direction.'),
  ('rfi-or-003', 'proj-oakridge', 'RFI-003', 'Play area underdrain outlet', 'Draft', 'Jordan Hale', '2026-12-29', 'Where does the play-area underdrain discharge if the proposed outlet lands in the new walk?', '');

insert into rfi_comments (id, rfi_id, author, body, created_at) values
  ('rc-001', 'rfi-or-001', 'Sample superintendent', 'Field check shows the pad is currently 0.15 feet low at the northeast corner.', '2026-12-18T15:10:00Z'),
  ('rc-002', 'rfi-or-002', 'Morgan Ellis', 'Spec section 33 40 00 governs. Answer logged.', '2026-12-09T18:00:00Z');

insert into submittals (id, project_id, number, revision, spec_section, subject, status, due_date) values
  ('sub-or-001', 'proj-oakridge', 'SUB-001', '0', '33 40 00', 'Storm drain pipe and fittings', 'Submitted', '2026-12-23'),
  ('sub-or-002', 'proj-oakridge', 'SUB-002', '1', '32 13 13', 'Concrete mix design', 'Revise and Resubmit', '2026-12-19'),
  ('sub-or-003', 'proj-oakridge', 'SUB-003', '0', '31 23 00', 'Import fill source', 'Approved', '2026-12-08'),
  ('sub-bf-001', 'proj-bayfront', 'SUB-001', '0', '32 12 16', 'Asphalt mix design', 'Open', '2027-01-15');

insert into submittal_documents (id, submittal_id, title, notes) values
  ('sd-001', 'sub-or-001', 'Pipe catalog sheets', 'For review. No approval stamp yet.'),
  ('sd-002', 'sub-or-001', 'Joint detail', 'Manufacturer joint detail for the 18-inch line.'),
  ('sd-003', 'sub-or-002', 'Mix design revision 1', 'Returned for a lower water-cement ratio.'),
  ('sd-004', 'sub-or-003', 'Import source letter', 'Approved source letter on file.'),
  ('sd-005', 'sub-bf-001', 'Proposed mix sheet', 'Waiting on the supplier data.');

insert into contracts (id, project_id, number, description, contract_type, status, company) values
  ('con-or-prime', 'proj-oakridge', 'PC-001', 'Oakridge Elementary site work', 'prime', 'Approved', 'Oakridge Unified School District'),
  ('con-or-clear', 'proj-oakridge', 'SC-001', 'Site clearing', 'subcontract', 'Approved', 'Pacific Clearing Co.'),
  ('con-or-earth', 'proj-oakridge', 'SC-002', 'Earthwork and storm drain', 'subcontract', 'Approved', 'Ridge Earthworks'),
  ('con-or-conc', 'proj-oakridge', 'SC-003', 'Concrete flatwork', 'subcontract', 'Ready for Review', 'Harbor Concrete'),
  ('con-bf-prime', 'proj-bayfront', 'PC-001', 'Bayfront parking lot', 'prime', 'Draft', 'Bayfront Properties');

insert into sov_lines (id, contract_id, item_no, description, quantity, unit, unit_price, scheduled_value, budget_code_id) values
  ('sov-or-p1', 'con-or-prime', '1', 'General conditions', 1, 'LS', 85000, 85000, 'bc-or-01100'),
  ('sov-or-p2', 'con-or-prime', '2', 'Site clearing', 1, 'LS', 120000, 120000, 'bc-or-02100'),
  ('sov-or-p3', 'con-or-prime', '3', 'Earthwork', 40000, 'CY', 16, 640000, 'bc-or-02200'),
  ('sov-or-p4', 'con-or-prime', '4', 'Storm drain', 1, 'LS', 310000, 310000, 'bc-or-02300'),
  ('sov-or-p5', 'con-or-prime', '5', 'Concrete flatwork', 22000, 'SF', 12.5, 275000, 'bc-or-03100'),
  ('sov-or-c1', 'con-or-clear', '1', 'Clear and grub', 8.5, 'AC', 9000, 76500, 'bc-or-02100'),
  ('sov-or-c2', 'con-or-clear', '2', 'Haul vegetation', 1, 'LS', 31500, 31500, 'bc-or-02100'),
  ('sov-or-e1', 'con-or-earth', '1', 'Mass excavation and fill', 40000, 'CY', 12.5, 500000, 'bc-or-02200'),
  ('sov-or-e2', 'con-or-earth', '2', 'Fine grade pads', 1, 'LS', 90000, 90000, 'bc-or-02200'),
  ('sov-or-e3', 'con-or-earth', '3', 'Storm drain pipe and structures', 1, 'LS', 280000, 280000, 'bc-or-02300'),
  ('sov-or-k1', 'con-or-conc', '1', 'Sidewalk and curb', 22000, 'SF', 11.25, 247500, 'bc-or-03100'),
  ('sov-bf-p1', 'con-bf-prime', '1', 'Earthwork', 1, 'LS', 180000, 180000, 'bc-bf-02200'),
  ('sov-bf-p2', 'con-bf-prime', '2', 'Asphalt paving', 1, 'LS', 240000, 240000, 'bc-bf-02700');

insert into sov_links (prime_line_id, subcontract_line_id) values
  ('sov-or-p2', 'sov-or-c1'),
  ('sov-or-p2', 'sov-or-c2'),
  ('sov-or-p3', 'sov-or-e1'),
  ('sov-or-p3', 'sov-or-e2'),
  ('sov-or-p4', 'sov-or-e3'),
  ('sov-or-p5', 'sov-or-k1');

insert into change_orders (
  id, project_id, kind, number, description, status, amount, budget_code_id, contract_id, source_pco_id, due_date
) values
  ('co-or-pco1', 'proj-oakridge', 'pco', 'PCO-001', 'Extra excavation at the north pad', 'Ready for Review', 18000, 'bc-or-02200', null, null, '2026-12-24'),
  ('co-or-cor1', 'proj-oakridge', 'cor', 'COR-001', 'North pad extra excavation', 'Ready for Review', 18000, 'bc-or-02200', 'con-or-prime', 'co-or-pco1', '2026-12-26'),
  ('co-or-sco1', 'proj-oakridge', 'sco', 'SCO-001', 'Ridge Earthworks extra excavation', 'Draft', 16200, 'bc-or-02200', 'con-or-earth', 'co-or-pco1', '2026-12-26'),
  ('co-or-pco2', 'proj-oakridge', 'pco', 'PCO-002', 'Owner-added walk at the bus loop', 'Approved', 9400, 'bc-or-03100', null, null, '2026-12-15'),
  ('co-or-pcc1', 'proj-oakridge', 'prime', 'PCCO-001', 'Bus loop walk', 'Approved', 9400, 'bc-or-03100', 'con-or-prime', 'co-or-pco2', '2026-12-16');
