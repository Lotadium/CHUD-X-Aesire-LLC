<p align="center">
  <!-- Logo: add docs/images/logo.png, then uncomment the next line and delete the placeholder line. -->
  <!-- <img src="docs/images/logo.png" alt="Client Tracking Information logo" width="180"> -->
  <em>[ Team logo goes here: docs/images/logo.png ]</em>
</p>

<h1 align="center">Client Tracking Information</h1>

<p align="center">
  <strong>Keeping public-agency contact records accurate, automatically.</strong><br>
  Team CHUD · California State University, Sacramento · CSC 190/191 Senior Project · for Aesire LLC
</p>

---

## Contents

- [Synopsis](#synopsis)
- [Features](#features)
- [Prototype](#prototype)
- [Architecture](#architecture)
- [Data model](#data-model)
- [Repository layout](#repository-layout)
- [Getting started](#getting-started)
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
| Data refresh & history | Refresh button with progress bar, contact lookup from websites, update in place, refresh results with the records to fix by hand, version history, flags, activity log | CHUD-7 | 🔄 In progress |
| Contact search & filters | Search by name, job title, organization or field of work; filters; "no match found" | CHUD-4 | 📅 CSC 191 |
| Authentication & access | Sign-in, staff vs. admin roles, protected admin functions | CHUD-5 | 📅 CSC 191 |
| New entity creation & distribution lists | Create an entity by name or URL, review before saving, duplicate warning, email lists | CHUD-8 | 📅 CSC 191 |
| Reports & expansion template | Management reports, Excel export, template for new industries | CHUD-9 | 📅 CSC 191 |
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
| Records list | *[ Figma export goes here: docs/images/prototype-records-list.png ]* <!-- ![Records list](docs/images/prototype-records-list.png) --> |
| Entity page | *[ Figma export goes here: docs/images/prototype-entity.png ]* <!-- ![Entity page](docs/images/prototype-entity.png) --> |
| Contact page | *[ Figma export goes here: docs/images/prototype-contact.png ]* <!-- ![Contact page](docs/images/prototype-contact.png) --> |
| Refresh | ![Refresh mockup](docs/images/prototype-refresh.png) |
| Refresh running | ![Refresh running mockup](docs/images/prototype-refresh-running.png) |
| Records couldn't be verified (pop-up) | ![Refresh pop-up mockup](docs/images/prototype-refresh-popup.png) |
| Review records after a refresh | ![Refresh review mockup](docs/images/prototype-refresh-review.png) |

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

<!-- Add the ERD export as docs/images/erd.png, then replace the placeholder with: ![ERD](docs/images/erd.png) -->
*[ ERD image goes here: docs/images/erd.png ]*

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
> *[ Updated ERD (V3) goes here: docs/images/erd-v3.png ]*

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

## Getting started

### Prerequisites

- **Node.js 24** and npm. The backend runs TypeScript files directly, which needs a recent Node.js.
- **Git**
- For the real database only: access to the team's **Neon** project and a **Brave Search API** key (ask the team).
  You don't need either to run the frontend with fake data or to run the tests.

### Installation

```bash
git clone <repository URL> 
cd CHUD-X-Aesire-LLC

cd frontend && npm install
cd ../backend && npm install
```

### Configuration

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

### Local development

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

**To do in CSC 191:**

- Add ESLint and a `lint` check to CI
- End-to-end tests of the main workflows: search, refresh, new entity, reports
- Product Owner acceptance testing against the charter requirements (CHUD-45)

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

Taken from the team's Jira backlog. CSC 190 (Fall 2026) covers setup, the database, website discovery and the data
refresh. CSC 191 (Spring 2027) covers the remaining epics, ending with delivery by **May 21, 2027** (charter 2.4).

> CSC 190 & 191 target dates and estimates below are proposed. 

| # | Milestone | Jira epic (stories) | Estimate | Target | Status |
|---|---|---|---|---|---|
| 1 | Project setup & architecture | CHUD-2 (16–19) | 2 weeks | Oct 19, 2026 | ✅ Done |
| 2 | Database & contact records | CHUD-3 (10–15) | 2 weeks | Oct 22, 2026 | ✅ Done |
| 3 | Entity website discovery | CHUD-6 (29–32, 48–50) | 2 weeks | Nov 2, 2026 | ✅ Done |
| 4 | Data refresh, version history & activity log | CHUD-7 (33–38, 52, 56) | 4 weeks | Dec 2026 | 🔄 In progress |
| 5 | Contact search & filters | CHUD-4 (20–24) | 3 weeks | Feb 2027 | 📅 CSC 191 |
| 6 | Authentication & access control | CHUD-5 (25–28) | 3 weeks | Early Mar 2027 | 📅 CSC 191 |
| 7 | New entity creation & distribution lists | CHUD-8 (39–42) | 3 weeks | Late Mar 2027 | 📅 CSC 191 |
| 8 | Reports & expansion template | CHUD-9 (43–44) | 3 weeks | Apr 2027 | 📅 CSC 191 |
| 9 | End-to-end & Product Owner acceptance testing | CHUD-47 (45) | 2 weeks | Early May 2027 | 📅 CSC 191 |
| 10 | Deploy to cloud & user documentation, **final delivery** | CHUD-47 (46) | 2 weeks | May 21, 2027 | 📅 CSC 191 |

```mermaid
gantt
    title Client Tracking Information: key milestones
    dateFormat YYYY-MM-DD
    axisFormat %b %Y
    section CSC 190 (Fall 2026)
    Project setup & architecture        :done,   m1, 2026-10-09, 2026-10-19
    Database & contact records          :done,   m2, 2026-10-09, 2026-10-22
    Entity website discovery            :done,   m3, 2026-10-18, 2026-11-02
    Data refresh & history              :active, m4, 2026-11-02, 2026-12-11
    section CSC 191 (Spring 2027)
    Contact search & filters            :        m5, 2027-01-25, 3w
    Authentication & access control     :        m6, after m5, 3w
    New entity creation & dist. lists   :        m7, after m6, 3w
    Reports & expansion template        :        m8, after m7, 3w
    E2E & acceptance testing            :        m9, after m8, 2w
    Deploy & documentation (delivery)   :crit,   m10, after m9, 2027-05-21
```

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
