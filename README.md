<p align="center">
  <img src="docs/images/logo.png" alt="Client Tracking Information logo" width="420">
</p>

<h1 align="center">Client Tracking Information</h1>

<p align="center">
  <strong>Keeping public-agency contact records accurate, automatically.</strong><br>
  Team CHUD · California State University, Sacramento · CSC 190/191 Senior Project · for Aesire LLC
</p>

<p align="center">
  <img src="docs/images/app-home.png" alt="Client Tracking Information home screen" width="720">
</p>

---

## Contents

- [Synopsis](#synopsis)
- [Features](#features)
- [Prototype](#prototype)
- [Architecture](#architecture)
- [Data model](#data-model)
- [Repository layout](#repository-layout)
- [Developer instructions](#developer-instructions)
- [Testing](#testing)
- [Contributing](#contributing)
- [Deployment](#deployment)
- [Timeline](#timeline)
- [About the project](#about-the-project)
- [AI use](#ai-use)

---

## Synopsis

Aesire LLC partners with consulting firms to provide IT services to the State of California. As part of that work it
keeps contact databases for public agencies and special districts across the state, such as fire districts and water
districts. Today those records are kept up to date by hand. That is slow, and records go stale as people change roles
or organizations.

**Client Tracking Information** is a web application that replaces that manual work. It:

- **finds each entity's official website** with a web search, ranks the results and saves the best match (or asks a
  person to choose when it isn't sure);
- **refreshes contact information** on demand, one record at a time, from each entity's website, updating records in
  place without creating duplicates;
- **keeps a full history**: every change is saved as a new version with the time and whether a person or the
  automatic refresh made it, and records are **flagged, never deleted**;
- lets staff **search** for contacts across California for emergency response, outreach and information distribution
  (CSC 191).

The data model is built so that new fields of work and industries (for example healthcare or transportation) can be
added later without redesigning the application.

---

## Features

Features come from the project charter (section 2.3) and the team's Jira epics.

| Feature | What it does | Jira | Status |
|---|---|---|---|
| Project setup & architecture | Repo, branching strategy, tech stack, dev environments, wireframes | CHUD-2 | ✅ Done |
| Database & contact records | Normalized schema, client test data import, REST API, records list, edit forms with validation | CHUD-3 | ✅ Done |
| Entity website discovery | Web search by entity name, ranking, auto-save of confident matches, review screen for unsure ones | CHUD-6 | ✅ Done |
| Data refresh & history | Refresh button with progress bar, contact lookup from websites, update in place, version history, activity log | CHUD-7 | ✅ Done |
| Fall frontend demo | Home page, navigation menu, record page, review screen, refresh results, record history panel, reports screen, flags | CHUD-53 | ✅ Done |
| Contact search & filters | Search by name, job title, organization or field of work; filters; "no match found" | CHUD-4 | 🔄 Search page done on sample data; search API and tests in CSC 191 |
| New entity creation & distribution lists | Create an entity by name or URL, review before saving, duplicate warning, email lists | CHUD-8 | 📅 CSC 191 |
| Reports & expansion template | Management reports, Excel export, template for new industries (the Reports screen is built on sample data) | CHUD-9 | 📅 CSC 191 |
| Authentication & access | Sign-in, staff vs. admin roles, protected admin functions | CHUD-5 | 📅 CSC 191 |
| Testing, deployment & documentation | End-to-end and client acceptance testing, cloud deployment, user guide | CHUD-47 | 📅 CSC 191 |

**Rules the app follows everywhere**

- **No deleting.** A record that is no longer valid is flagged with a reason and keeps its history (charter 2.3 f.iv).
- **Automatic dates.** Every record has a created, last updated and last verified date (charter 2.3 g).
- **Who changed it.** Every change records whether a person or the automatic refresh made it.

---

## Prototype

The screens follow the team's Figma mockups, reviewed with the client.

<!-- Add the Figma exports to docs/images/ and replace each placeholder with the image line next to it. -->

| Screen | Mockup |
|---|---|
| Home (Screen 1) | ![Home mockup](docs/images/prototype-home.png) |
| Refresh | ![Refresh mockup](docs/images/prototype-refresh.png) |
| Refresh running | ![Refresh running mockup](docs/images/prototype-refresh-running.png) |
| Records couldn't be verified (pop-up) | ![Refresh pop-up mockup](docs/images/prototype-refresh-popup.png) |
| Review records after a refresh | ![Refresh review mockup](docs/images/prototype-refresh-review.png) |
| Reports (Screen 4) | ![Reports mockup](docs/images/prototype-reports.png) |
| A standard report: Newly Updated Information | ![Report mockup](docs/images/prototype-report-newly-updated.png) |

**Coming in CSC 191: New Record (CHUD-8).** Pick a field of work, enter the entity's name or website, review the
contacts the app finds, then save. If a similar entity already exists, the app warns before saving (CHUD-41).

| New record | Duplicate warning |
|---|---|
| ![New record mockup](docs/images/prototype-new-record.png) | ![Duplicate warning mockup](docs/images/prototype-new-record-duplicate.png) |

### Working app

Screenshots of finished screens, taken with the frontend's fake sample data (no real client records). More are added
as screens are finished.

**Refresh (CHUD-33).** Starts a refresh of every record. A progress bar shows how many records are done, and a pop-up
lists the records that couldn't be verified.

| Ready | Running | Finished |
|---|---|---|
| ![Refresh page](docs/images/app-refresh.png) | ![Refresh running](docs/images/app-refresh-running.png) | ![Refresh pop-up](docs/images/app-refresh-popup.png) |

**Refresh results (CHUD-56).** The counts for a run, every record that needs attention with the reason, links to open
or fix each one and check it again, and the recent refreshes.

![Refresh results](docs/images/app-refresh-results.png)

**Search and records (CHUD-4, CHUD-53, CHUD-64).** Search across contacts with filters, open a result's record page
with its contacts, website and history, and edit or flag an entity or contact.

| Search | Record page |
|---|---|
| ![Search page](docs/images/app-search.png) | ![Record page](docs/images/app-record.png) |
| **Edit entity** | **Edit contact** |
| ![Edit entity form](docs/images/app-entity.png) | ![Edit contact form](docs/images/app-contact.png) |

**Reports (CHUD-67).** The three standard reports and a custom report builder, with export to Excel. Opening a
report shows its table, for example Newly Updated Information with each field's previous and new value and whether
a person or the automatic refresh changed it. The page runs on sample data until the reports API is built in CSC 191
(CHUD-43).

| Reports | Newly Updated Information report |
|---|---|
| ![Reports page](docs/images/app-reports.png) | ![Newly Updated Information report](docs/images/app-report-newly-updated.png) |

---

## Architecture

```mermaid
flowchart LR
    user([Aesire staff]) --> fe["Frontend<br/>React + TypeScript + Vite"]
    fe -->|REST /api| api["API<br/>Node.js + Hono<br/>(Cloudflare)"]
    api --> db[("PostgreSQL<br/>on Neon")]
    api -->|website discovery| search["Brave Search API"]
    api -->|data refresh| sites["Entity websites<br/>(contact crawler)"]
```

### How a refresh runs

Cloudflare limits how long one request can run, so the Refresh page drives a run a few records at a time and updates
the progress bar after each batch (CHUD-33 and CHUD-35). The results screen reads the finished run (CHUD-56).

```mermaid
sequenceDiagram
    actor Staff
    participant FE as Refresh page
    participant API as API
    participant DB as Postgres (Neon)
    participant Web as Brave Search + entity websites

    Staff->>FE: Click Refresh
    FE->>API: POST /api/refresh { all: true }
    API->>DB: Create refresh_run and refresh_item rows
    API-->>FE: Run summary (0 of N processed)
    loop Until status is COMPLETE
        FE->>API: POST /api/refresh/:id/process
        API->>Web: Find website if missing, crawl contact pages
        API->>DB: Update records in place (history saved by triggers)
        API-->>FE: Summary: processed, verified, updated, unverified
        FE->>Staff: Move the progress bar
    end
    FE->>Staff: Pop-up: all verified, or the records that couldn't be verified
    Staff->>FE: View full results
    FE->>API: GET /api/refresh/:id
    API-->>FE: Counts and unverified records with reasons
    Staff->>FE: Fix a record by hand, then Check again (refreshes just that record)
```

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript, Vite, Tailwind CSS, Zod (validation), Vitest + Testing Library |
| Backend | Node.js, TypeScript, Hono, `pg` (Postgres client), cheerio and robots-parser (contact crawler), `node:test` |
| Hosting | Cloudflare for the frontend and API (planned for CSC 191 deployment) |
| Database | PostgreSQL hosted on Neon; versioning and history done by database triggers |
| External services | Brave Search API (website discovery), entity websites (contact lookup) |
| Tools | Git + GitHub (pull requests), Jira (backlog and sprints), Figma (mockups), dbdiagram.io (ERD) |

---

## Data model

![Entity relationship diagram (V2)](docs/images/erd.png)

The original flat contact record is split into normalized tables: **domain** (field of work), **organization**
(entity), **person**, **position** (a person's job at an organization, the contact record), **email** and
**department**. Every change to these tables is copied into **record_history**, so previous versions are always
available, and records are flagged instead of deleted.

- Full ERD (V2): [`DataBase/CTI - ERD_flag_additionV2.pdf`](DataBase/CTI%20-%20ERD_flag_additionV2.pdf)
- Tables, rules and setup: [`DataBase/README.md`](DataBase/README.md)

> 🚧 **Updated ERD (V3) to come.** The V2 diagram shows the core tables and flag columns only. Since then the add-on
> SQL files have added the website discovery columns and `website_candidate` table (CHUD-30), the `web_search_log`
> table (CHUD-49), the `refresh_run` and `refresh_item` tables (CHUD-35), and the last verified date default
> (CHUD-36). A V3 diagram covering all of these will replace the image above.
>
> <!-- Add the V3 ERD as docs/images/erd-v3.png and DataBase/CTI - ERD V3.pdf, then update the image and link above. -->

---

## Repository layout

| Folder | What's in it | Details |
|---|---|---|
| `frontend/` | The web app (screens, forms, validation, fake data for development) | [frontend/README.md](frontend/README.md) |
| `backend/` | The REST API, website discovery, ranking, data refresh, contact crawler | [backend/README.md](backend/README.md) |
| `DataBase/` | Schema, add-on SQL files (run in order) and the ERD | [DataBase/README.md](DataBase/README.md) |
| `Data/` | Loader for the client's test spreadsheet | [Data/README.md](Data/README.md) |
| `docs/images/` | Logo, ERD and prototype images used in this README | |
| `.github/` | Pull request template and the CI workflow (automated checks) | [CONTRIBUTING.md](CONTRIBUTING.md) |

---

## Developer instructions

Everything a new developer needs to run the project on their own computer. How we branch, commit and review is in
[Contributing](#contributing).

> 🚧 **Placeholder: to be expanded in CSC 191.** Planned additions: an API reference for every endpoint, the
> coding standards the team follows (React, TypeScript, SQL), how to add a new screen or endpoint, a troubleshooting
> section, and setup for the sign-in and roles added in CHUD-5.

### Getting started

#### Prerequisites

- **Node.js 24** and npm. The backend runs TypeScript files directly, which needs a recent Node.js.
- **Git**
- For the real database only: access to the team's **Neon** project and a **Brave Search API** key (ask the team).
  You don't need either to run the frontend with fake data or to run the tests.

#### Installation

```bash
git clone https://github.com/Lotadium/CHUD-X-Aesire-LLC.git
cd CHUD-X-Aesire-LLC

cd frontend && npm install
cd ../backend && npm install
```

#### Configuration

Settings live in git-ignored files. Copy the examples and fill in your own values, and never commit the copies.

```bash
cp backend/.env.example backend/.env                # database connection and Brave key
cp frontend/.env.example frontend/.env.local        # only to use the real API instead of fake data
```

| Variable | File | Required | Used for |
|---|---|---|---|
| `DATABASE_URL` | `backend/.env` | Yes, for the API | Neon connection string (Neon console → Connect, choose your branch) |
| `BRAVE_API_KEY`, `BRAVE_SEARCH_ENDPOINT` | `backend/.env` | Yes, for the API | Web search for website discovery and the refresh |
| `PORT`, `CORS_ORIGIN`, `WEB_SEARCH_MONTHLY_LIMIT`, `CRAWLER_USER_AGENT`, `REFRESH_TIME_BUDGET_MS` | `backend/.env` | No | Port, allowed origins, search limit, crawler name, refresh time limit (defaults in the example file) |
| `VITE_USE_REAL_API`, `VITE_API_URL`, `VITE_API_USER` | `frontend/.env.local` | No | Use the real API, its address, and your name for the change history |
| `TEST_DATABASE_URL` | your shell | No | A throwaway local Postgres database for the API tests (never Neon) |

A new Neon branch needs the tables first: run the SQL files in the order in
[DataBase/README.md](DataBase/README.md#setup-neon).

#### Local development

**Frontend only, with fake data** (no backend, database or keys needed):

```bash
cd frontend
npm run dev            # http://localhost:5173
```

**Full app** (backend + frontend against the real database), in two terminals:

```bash
cd backend
npm run local          # API on http://localhost:8787 (uses backend/.env)
```

```bash
cd frontend            # with frontend/.env.local copied from the example
npm run dev            # http://localhost:5173
```

Check the API with `http://localhost:8787/api/health`. More detail is in [frontend/README.md](frontend/README.md) and
[backend/README.md](backend/README.md).

---

## Testing

Run the same checks the automated CI runs on every pull request:

```bash
cd frontend
npm run typecheck      # TypeScript type check
npm test               # component and validation tests (Vitest)
npm run build          # production build

cd ../backend
npm run typecheck
npm test               # unit tests; the web search is always mocked, so no API key or credit is used
```

The backend API tests also run when `TEST_DATABASE_URL` points to a throwaway local Postgres database. They are
skipped otherwise and refuse to run against Neon. See [backend/README.md](backend/README.md#test-it).

**Automated checks:** [`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs a `frontend` job (type check,
tests, build) and a `backend` job (type check, tests, including the API tests against a throwaway Postgres service)
on every pull request into `main`. Both must pass before
merging. The TypeScript type check is the project's static check for now.

> 🚧 **Placeholder: to be completed in CSC 191** (CHUD-45).
>
> - Add ESLint and a `lint` check to CI
> - Unit tests for the search API (CHUD-24) and for sign-in and roles (CHUD-28)
> - End-to-end tests of the main workflows: search, refresh, new entity, reports
> - A test plan and results for Product Owner acceptance testing against the charter requirements

---

## Contributing

Work happens on one branch per Jira ticket (`CHUD-<number>-<short-description>`), merged into `main` through a pull
request that needs passing checks and one approval. New commits need a new approval. Branching, commit messages,
pull requests, code review and merging are covered in **[CONTRIBUTING.md](CONTRIBUTING.md)**.

---

## Deployment

> 🚧 **Placeholder: to be completed in CSC 191** (CHUD-46).

Planned:

- **Database:** a production branch on Neon. Run `database_schema.sql`, then each add-on file in the order listed in
  [DataBase/README.md](DataBase/README.md#setup-neon).
- **API:** deployed to Cloudflare, connecting to Neon with the Neon connection string.
- **Frontend:** a static build (`npm run build` in `frontend/`) deployed to Cloudflare, pointed at the deployed API.
- **Secrets:** the Neon connection string and the Brave API key are stored as Cloudflare secrets, never in the
  repository.
- **Handoff:** user guide, admin guide, and transfer of the hosting accounts to the client. Running costs are the
  client's (charter 2.4).

---

## Timeline

This is what Team CHUD expects to build in **CSC 191 (Spring 2027)**. The milestones are the remaining user stories
in our [Jira backlog](https://csus-team-2026-2027.atlassian.net/jira/software/projects/CHUD/boards/34/backlog),
in the order of the Jira sprints, and end with delivery to Aesire by **May 21, 2027** (charter 2.4).

**Estimates** use the team's Jira scale: **1 story point = 1 hour** of work. Points for CHUD-20 and CHUD-24 come from
Jira. The others are the team's proposed estimates and will be entered in Jira at sprint planning.

### Where CSC 190 left off

| Sprint (Jira) | Dates | Milestone | Status |
|---|---|---|---|
| Sprint 1 | Oct 5 – Oct 19, 2026 | Project setup & architecture (CHUD-2), database & contact records (CHUD-3) | ✅ Done |
| Sprint 2 | Oct 22 – Nov 2, 2026 | Entity website discovery (CHUD-6) | ✅ Done |
| Sprint 3 | Nov 3 – Nov 16, 2026 | Data refresh, version history & activity log (CHUD-7) | ✅ Done |
| Sprint 4 | Nov 16 – Nov 30, 2026 | Fall frontend demo (CHUD-53): home, search, record page, review, refresh results, reports screen | ✅ Done |

### CSC 191 milestones

| # | Sprint (Jira) | Dates | Milestone | User stories | Estimate |
|---|---|---|---|---|---|
| 1 | Sprint 5 | Jan 25 – Feb 8, 2027 | **Search on real data**: finish CHUD-4 carried over from Sprint 4 | CHUD-20 Search API (5) · CHUD-24 Search unit tests (3) | 8 pts |
| 2 | Sprint 5 | Jan 25 – Feb 8, 2027 | **New entity creation & distribution lists** (CHUD-8) | CHUD-39 Create entity by name or URL (8) · CHUD-40 Review contacts before saving (5) · CHUD-41 Duplicate entity warning (3) · CHUD-42 Distribution lists (5) | 21 pts |
| 3 | Sprint 6 | Feb 8 – Feb 22, 2027 | **Reports & expansion template** (CHUD-9) | CHUD-43 Executive reports with Excel export, connected to the Reports screen (8) · CHUD-44 Template for new fields of work (5) | 13 pts |
| 4 | Sprint 7 | Feb 22 – Mar 8, 2027 | **Authentication & access control** (CHUD-5) | CHUD-25 Login/logout, secure passwords (8) · CHUD-26 Staff vs. admin roles (5) · CHUD-27 Protect admin routes (3) · CHUD-28 Auth tests (3) | 19 pts |
| 5 | Sprint 8 | Mar 8 – Mar 22, 2027 | **Testing, deployment & documentation** (CHUD-47) | CHUD-45 End-to-end & Product Owner acceptance testing (8) · CHUD-46 Deploy to Cloudflare + Neon, user documentation (8) | 16 pts |
| 6 | After Sprint 8 | Mar 22 – May 21, 2027 | **Product Owner feedback, fixes, final presentation and delivery** (charter 2.4) | Fixes from acceptance testing; handoff of code, docs and hosting accounts | — |
| | | | | **Total planned for CSC 191** | **77 pts** |

```mermaid
gantt
    title Client Tracking Information: CSC 191 milestones (Spring 2027)
    dateFormat YYYY-MM-DD
    axisFormat %b %d
    section Sprint 5
    Search API & tests (CHUD-4)            :s1, 2027-01-25, 2027-02-08
    New entity & distribution lists (CHUD-8) :s2, 2027-01-25, 2027-02-08
    section Sprint 6
    Reports & expansion template (CHUD-9)  :s3, 2027-02-08, 2027-02-22
    section Sprint 7
    Authentication & access (CHUD-5)       :s4, 2027-02-22, 2027-03-08
    section Sprint 8
    Testing, deployment & docs (CHUD-47)   :s5, 2027-03-08, 2027-03-22
    section Delivery
    Feedback, fixes & handoff              :s6, 2027-03-22, 2027-05-21
    Final delivery to Aesire               :milestone, crit, m1, 2027-05-21, 0d
```

---

## About the project

Client Tracking Information is being built by **Team CHUD**, six Computer Science seniors at California State
University, Sacramento, for the two-semester senior project (CSC 190/191). The client and Product Owner is
**Aesire LLC**.

- **Academic project:** neither the students, the faculty adviser nor CSUS can be held responsible for errors in the
  software, unmet requirements, or failure to deliver it (charter 3.2).
- **Support:** after delivery, the team has no obligation to provide maintenance or support (charter 3.3).
- **Ownership:** the team keeps nominal ownership. The client receives the source code, executable code and all
  documentation, and the CSUS Computer Science Department may use the project as an example of student work.
- **Hosting:** the app needs a running server. Hosting and running costs are the client's responsibility
  (charter 2.4, 3.4).
- **Client data:** only client-approved sample data is used in development. Real client records are never committed.

---

## AI use

The class allows AI assistance and requires it to be disclosed. Each source file notes any AI help in its header, and
each folder's README describes how AI was used for that part of the project (see "AI use" or "AI assistance" in
[frontend](frontend/README.md#ai-assistance), [backend](backend/README.md#ai-use), [DataBase](DataBase/README.md) and
[Data](Data/README.md#ai-use)). This README was drafted with AI help from Claude Code (Opus 5.5) and reviewed by the
team.
