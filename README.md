# SBG Project Management

A simpler construction project management app for South Bay Grading. This first version covers projects, daily reports, RFIs, submittals, contracts, budget codes, and change orders.

## Run locally

```bash
npm install
npm run dev
```

The dev server uses a local database and loads sample jobs. There is no separate login screen. A published private or team app uses the platform sign-in. Anyone who can open the app can view the jobs. Only the signed-in owner can create, edit, or delete records.

## What is included

- Projects list and project home with counts
- Daily reports, one per date
- RFIs and submittals
- Prime and subcontract contracts with a schedule of values
- Budget codes with original budget, commitments, and pending changes
- Schedule lines joined by budget code, plus a direct link from a prime line to subcontract lines
- Potential change orders, change order requests, subcontract change orders, and prime change orders

Sample records are invented. They are not copied from another project system.
