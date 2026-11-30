// Written with help from Claude Code (Sonnet 5.5) (AI assistant). Reviewed and tested by Irene Riva. See frontend/README.md → "AI assistance".
//
// Data for the Reports screen (CHUD-67, charter 2.3 h): three standard reports, a report built from a checklist
// of data elements, and the Excel export. Like refreshApi.ts, this module has its own fake and real versions,
// chosen by the same switch as the rest of the app (VITE_USE_REAL_API in .env.local).
//
//   Fake (default): made-up report rows. The names match the sample records (fakeData.ts), and the dates are
//                   relative to today so "Last 30 Days" always has something to show.
//   Real:           the report endpoints are not built yet (the backend continues next semester), so every
//                   call says so instead of showing wrong numbers.

export type Column = { key: string; label: string };
export type Report = { title: string; columns: Column[]; rows: Record<string, string>[] };

export type StandardReportId = "updated" | "new30" | "notFound";

export const STANDARD_REPORTS: { id: StandardReportId; title: string; description: string }[] = [
  { id: "updated", title: "Newly Updated Information", description: "Contacts whose details changed in the latest refresh, with the old and new values." },
  { id: "new30", title: "Last 30 Days Records", description: "Records added to the database in the last 30 days." },
  { id: "notFound", title: "Last Seen “Contact not found”", description: "Records where the last refresh could not find a contact, and why." },
];

// Blank values read "Not Found" (charter 2.3 e.v)
export const NOT_FOUND = "Not Found";

// ---- The checklist for "Create your own report" ----

export type CustomField = { key: string; label: string; available: boolean };
export type CustomGroup = { title: string; fields: CustomField[] };

// `available: false`: in the Figma, but the database does not store it yet, so it cannot be ticked
export const CUSTOM_GROUPS: CustomGroup[] = [
  {
    title: "Record",
    fields: [
      { key: "domain", label: "Domain", available: true },
      { key: "entity", label: "Entity name", available: true },
      { key: "website", label: "Website URL", available: true },
      { key: "mainPhone", label: "Main phone", available: false },
      { key: "address", label: "Address", available: false },
    ],
  },
  {
    title: "Contact",
    fields: [
      { key: "contactName", label: "Contact name", available: true },
      { key: "title", label: "Title", available: true },
      { key: "email", label: "Email", available: true },
      { key: "phone", label: "Phone", available: true },
    ],
  },
  {
    title: "Audit",
    fields: [
      { key: "created", label: "Created date", available: true },
      { key: "verified", label: "Last verified", available: true },
      { key: "updated", label: "Last updated", available: true },
      { key: "updatedBy", label: "Updated by (user or automated refresh)", available: true },
    ],
  },
];

// What is ticked when the screen opens (as in the Figma)
export const DEFAULT_FIELDS = ["domain", "entity", "contactName", "title", "updated", "updatedBy"];

const DATE_FIELDS = ["created", "verified", "updated"];

// ---- Fake data ----

const DAY = 24 * 60 * 60 * 1000;

// An ISO date `n` days before today (at noon, so the day does not change with the time zone)
function daysAgo(n: number): string {
  const d = new Date(Date.now() - n * DAY);
  d.setUTCHours(12, 0, 0, 0);
  return d.toISOString();
}

export function formatDate(iso: string): string {
  if (iso === "") return NOT_FOUND;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? NOT_FOUND : d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

const REFRESH = "Automated refresh";
const STAFF = "Staff user";

type Row = {
  domain: string; entity: string; website: string; contactName: string; title: string; email: string; phone: string;
  created: string; verified: string; updated: string; updatedBy: string;
};

// One row per organization with its main contact (the same people as the sample records)
function sampleRows(): Row[] {
  return [
    { domain: "Fire", entity: "Sacramento Metro Fire", website: "metrofire.ca.gov", contactName: "Dana Lopez", title: "Board Clerk", email: "dlopez@metrofire.ca.gov", phone: "(916) 859-4300 ext. 12", created: "2026-10-05T12:00:00.000Z", verified: "2026-10-28T12:00:00.000Z", updated: "2026-10-20T12:00:00.000Z", updatedBy: REFRESH },
    { domain: "Water", entity: "Folsom Water District", website: "", contactName: "Marcus J Reed", title: "General Manager", email: "", phone: "(916) 555-0142", created: "2026-10-05T12:00:00.000Z", verified: "2026-10-05T12:00:00.000Z", updated: "2026-10-05T12:00:00.000Z", updatedBy: STAFF },
    { domain: "Fire", entity: "Rio Linda Fire", website: "riolindafire.example.com", contactName: "Tomas Ibarra", title: "Fire Chief", email: "tibarra@riolindafire.example.com", phone: "(916) 555-0121 ext. 100", created: daysAgo(6), verified: daysAgo(5), updated: daysAgo(5), updatedBy: REFRESH },
    { domain: "EMS", entity: "Elk Grove EMS Authority", website: "elkgroveems.example.com", contactName: "Elena Vasquez", title: "Medical Director", email: "evasquez@elkgroveems.example.com", phone: "(916) 555-0130", created: daysAgo(12), verified: daysAgo(12), updated: daysAgo(12), updatedBy: STAFF },
    { domain: "Water", entity: "Delta Resource Conservation", website: "deltaconservation.example.com", contactName: "Lindsey Park", title: "Program Coordinator", email: "", phone: "(916) 555-0140", created: daysAgo(18), verified: "", updated: daysAgo(18), updatedBy: REFRESH },
    { domain: "Fire", entity: "Galt Fire Protection District", website: "galtfire.example.com", contactName: "Ray Delgado", title: "Fire Chief", email: "rdelgado@galtfire.example.com", phone: "(209) 555-0150", created: daysAgo(25), verified: daysAgo(4), updated: daysAgo(14), updatedBy: STAFF },
    { domain: "Water", entity: "Natomas Water Authority", website: "", contactName: "Sam Okafor", title: "District Engineer", email: "sokafor@natomaswater.example.com", phone: "(916) 555-0160", created: daysAgo(40), verified: daysAgo(40), updated: daysAgo(40), updatedBy: REFRESH },
    { domain: "Water", entity: "Valley Mosquito Abatement", website: "", contactName: "Hannah Lee", title: "District Manager", email: "hlee@valleymosquito.example.com", phone: "(916) 555-0170", created: daysAgo(60), verified: daysAgo(60), updated: daysAgo(60), updatedBy: REFRESH },
    { domain: "Fire", entity: "Citrus Heights Fire Rescue", website: "citrusheightsfire.example.com", contactName: "Gordon Pike", title: "Fire Chief", email: "gpike@citrusheightsfire.example.com", phone: "(916) 555-0180", created: daysAgo(70), verified: daysAgo(30), updated: daysAgo(20), updatedBy: STAFF },
    { domain: "Water", entity: "Wilton Water Works", website: "wiltonwater.example.com", contactName: "Beth Marlowe", title: "General Manager", email: "bmarlowe@wiltonwater.example.com", phone: "(916) 555-0190", created: daysAgo(90), verified: daysAgo(8), updated: daysAgo(8), updatedBy: REFRESH },
    { domain: "Fire", entity: "Antelope Valley Fire", website: "antelopevalleyfire.example.com", contactName: "Mia Tran", title: "Fire Marshal", email: "mtran@antelopevalleyfire.example.com", phone: "", created: daysAgo(100), verified: daysAgo(15), updated: daysAgo(15), updatedBy: REFRESH },
    { domain: "Fire", entity: "Station 12 (General Line)", website: "station12.example.com", contactName: "Alex Moreno", title: "Captain", email: "", phone: "", created: daysAgo(110), verified: daysAgo(110), updated: daysAgo(110), updatedBy: REFRESH },
  ];
}

const show = (value: string) => (value.trim() === "" ? NOT_FOUND : value);

function updatedReport(): Report {
  const rows = [
    ["Sacramento Metro Fire", "Dana Lopez", "Phone", "(916) 859-4000", "(916) 859-4300", daysAgo(10), REFRESH],
    ["Folsom Water District", "Marcus J Reed", "Title", "Operations Manager", "General Manager", daysAgo(9), REFRESH],
    ["Rio Linda Fire", "Tomas Ibarra", "Email", "", "tibarra@riolindafire.example.com", daysAgo(5), REFRESH],
    ["Galt Fire Protection District", "Ray Delgado", "Email", "rdelgado@old.example.com", "rdelgado@galtfire.example.com", daysAgo(14), STAFF],
    ["Delta Resource Conservation", "", "Website URL", "", "deltaconservation.example.com", daysAgo(18), REFRESH],
  ];
  return {
    title: "Newly Updated Information",
    columns: [
      { key: "entity", label: "Entity" },
      { key: "contact", label: "Contact" },
      { key: "field", label: "Field updated" },
      { key: "previous", label: "Previous value" },
      { key: "next", label: "New value" },
      { key: "updated", label: "Last updated" },
      { key: "updatedBy", label: "Updated by" },
    ],
    rows: rows.map(([entity, contact, field, previous, next, updated, updatedBy]) => ({
      entity, contact: show(contact), field, previous: show(previous), next: show(next), updated: formatDate(updated), updatedBy,
    })),
  };
}

function newRecordsReport(): Report {
  const rows = sampleRows()
    .filter((r) => Date.now() - new Date(r.created).getTime() <= 30 * DAY)
    .sort((a, b) => b.created.localeCompare(a.created));
  return {
    title: "Last 30 Days Records",
    columns: [
      { key: "entity", label: "Entity" },
      { key: "website", label: "Website URL" },
      { key: "contactName", label: "Primary contact" },
      { key: "title", label: "Contact title" },
      { key: "created", label: "Added" },
    ],
    rows: rows.map((r) => ({
      entity: r.entity, website: show(r.website), contactName: show(r.contactName), title: show(r.title), created: formatDate(r.created),
    })),
  };
}

function notFoundReport(): Report {
  const rows = [
    ["Hartley Water District", "", daysAgo(3), "No staff directory found on the website"],
    ["Station 12 (General Line)", "station12.example.com", daysAgo(3), "Contact listed without a name"],
    ["Valley Mosquito Abatement", "", daysAgo(3), "Website could not be located"],
    ["Delta Resource Conservation", "deltaconservation.example.com", daysAgo(3), "Website could not be reached"],
  ];
  return {
    title: "Last Seen “Contact not found”",
    columns: [
      { key: "entity", label: "Entity" },
      { key: "website", label: "Website URL" },
      { key: "checked", label: "Last checked" },
      { key: "reason", label: "Reason" },
    ],
    rows: rows.map(([entity, website, checked, reason]) => ({ entity, website: show(website), checked: formatDate(checked), reason })),
  };
}

const fakeReports = {
  async standard(id: StandardReportId): Promise<Report> {
    await new Promise((r) => setTimeout(r, 150));
    if (id === "updated") return updatedReport();
    if (id === "new30") return newRecordsReport();
    return notFoundReport();
  },

  // Only the ticked data elements, in the order of the checklist
  async custom(keys: string[]): Promise<Report> {
    await new Promise((r) => setTimeout(r, 150));
    const fields = CUSTOM_GROUPS.flatMap((g) => g.fields).filter((f) => f.available && keys.includes(f.key));
    return {
      title: "Custom report",
      columns: fields.map((f) => ({ key: f.key, label: f.label })),
      rows: sampleRows().map((row) =>
        Object.fromEntries(
          fields.map((f) => {
            const value = row[f.key as keyof Row];
            return [f.key, DATE_FIELDS.includes(f.key) ? formatDate(value) : show(value)];
          }),
        ),
      ),
    };
  },
};

// ---- Real API (not available yet) ----

const NOT_AVAILABLE = "Reports are not available on the real API yet. Turn off VITE_USE_REAL_API to see them with sample data.";

const realReports = {
  async standard(_id: StandardReportId): Promise<Report> {
    throw new Error(NOT_AVAILABLE);
  },
  async custom(_keys: string[]): Promise<Report> {
    throw new Error(NOT_AVAILABLE);
  },
};

const useReal = import.meta.env.VITE_USE_REAL_API === "true";
const reports = useReal ? realReports : fakeReports;

export const getStandardReport = reports.standard;
export const runCustomReport = reports.custom;

// ---- Excel export ----

// One CSV cell: quoted when it holds a comma, a quote or a new line
const csvCell = (value: string) => (/[",\n\r]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value);

/** The report as CSV text, which Excel opens. */
export function reportToCsv(report: Report): string {
  const lines = [report.columns.map((c) => csvCell(c.label)).join(",")];
  for (const row of report.rows) lines.push(report.columns.map((c) => csvCell(row[c.key] ?? "")).join(","));
  return lines.join("\r\n") + "\r\n";
}

/** Downloads the report as a .csv file (a byte order mark first, so Excel reads accents correctly). */
export function downloadReport(report: Report): void {
  const blob = new Blob(["﻿", reportToCsv(report)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${report.title.replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "").toLowerCase()}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
