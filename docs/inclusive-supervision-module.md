# Inclusive Supervision Module

## Architecture

- Frontend: Next.js App Router with React client components under `app/admin/supervision/*`
- Backend: Express + TypeScript module under `src/routes/supervision.routes.ts`
- Data access: PostgreSQL with Drizzle schema and a dedicated repository/service/controller stack
- Auth: JWT-based auth middleware with role-based access control
- Export: CSV and Excel-compatible XML generated server-side without extra dependencies

## Actors

### Regional Inspector

- Access: `/admin/supervision/*`
- Scope: territorial only
- Permissions:
  - view regional company statistics
  - view regional pipeline
  - view regional compliance reports
  - validate reports
  - reject reports only with mandatory recommendation
  - add recommendations
  - view offer performance in region
  - view hired candidates only

### ANETI

- Access: `/admin/supervision/*`
- Scope: national
- Permissions:
  - view all companies and platform KPIs
  - supervise offers and pipeline nationally
  - view compliance reports
  - validate reports
  - reject reports only with mandatory recommendation
  - add recommendations
  - view shortlisted and hired candidates
  - export institutional reports

## Backend Folder Structure

```text
handi_talents-main/src/
  controllers/
    supervision.controller.ts
  db/schema/
    compliance-report.schema.ts
  repositories/
    supervision.repository.ts
  routes/
    supervision.routes.ts
  services/
    supervision.service.ts
handi_talents-main/sql/
  2026-04-05_supervision_module.sql
```

## Frontend Folder Structure

```text
handi_front-master/app/admin/supervision/
  page.tsx
  pipeline/page.tsx
  reports/page.tsx
  reports/[id]/page.tsx
  offers/page.tsx
  candidates/page.tsx
  export/page.tsx
handi_front-master/components/supervision/
  supervision-shell.tsx
  supervision-dashboard.tsx
  supervision-pipeline.tsx
  compliance-reports-list.tsx
  compliance-report-detail.tsx
  offers-performance.tsx
  candidates-visibility.tsx
  export-panel.tsx
  use-supervision-query.tsx
handi_front-master/lib/
  supervision.ts
```

## Data Model

### Existing entities reused

- `utilisateur`
- `entreprise`
- `offre_emploi`
- `offre_statistiques`
- `candidat`
- `candidature`

### New entity

- `compliance_report`
  - belongs to one company
  - submitted by one user
  - optionally reviewed by one user
  - stores KPI snapshot for the reporting period
  - stores recommendation history as JSON

## Relationships

- `utilisateur (role=inspecteur|aneti)` supervises data by role and region
- `entreprise` belongs to one `utilisateur`
- `offre_emploi` belongs to one `entreprise`
- `candidature` links `candidat` to `offre_emploi`
- `compliance_report` belongs to one `entreprise`
- `compliance_report.submitted_by_user_id -> utilisateur`
- `compliance_report.reviewed_by_user_id -> utilisateur`

## API Design

Base path: `/api/supervision`

### Statistics

- `GET /statistics/overview`
- `GET /pipeline`

### Reports

- `GET /reports`
- `GET /reports/:id`
- `POST /reports`
- `POST /reports/:id/validate`
- `POST /reports/:id/reject`
- `POST /reports/:id/recommendations`

### Offers

- `GET /offers`

### Candidates

- `GET /candidates`

### Export

- `GET /export?dataset=statistics|offers|reports|candidates&format=csv|excel`

## RBAC Rules

- Inspector:
  - backend filter applied via company territory
  - if no region exists on the token, access is refused
  - candidates endpoint returns hired stage only

- ANETI:
  - national visibility
  - candidates endpoint returns shortlisted and hired stages

- Privacy:
  - candidate endpoint returns reference, company, offer, stage, dates, region
  - no personal email
  - no phone
  - no disability-card data
  - no medical or accessibility-sensitive profile details

## Business Rules

- Rejecting a report requires a recommendation
- Inspector scope is limited to their territory
- ANETI sees all companies
- Sensitive candidate fields are never exposed in supervision responses
- Export responses inherit the same RBAC and privacy filters as screen views

## Frontend Pages

- Dashboard: KPI cards and top supervised companies
- Pipeline: company-by-company flow table
- Compliance reports list: filterable review queue
- Report detail: validate, reject with mandatory recommendation, add recommendation
- Offers performance: company name, offer, views, shortlisted, hired
- Candidate visibility: privacy-safe list
- Export: CSV and Excel-compatible exports

## Production Notes

- Add the SQL migration before using the module in a non-empty environment
- If you later want native `.xlsx`, plug a workbook library into `SupervisionService.exportDataset`
- The supervision service is intentionally centralized so territorial filtering and privacy rules stay server-enforced
