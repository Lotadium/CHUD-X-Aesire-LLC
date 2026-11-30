// Written with help from Claude Code (Sonnet 5.5) (AI assistant). Reviewed and tested by Irene Riva. See frontend/README.md → "AI assistance".
// Tests for the report data and the export (CHUD-67). They use the fake reports.
import { afterEach, expect, test, vi } from "vitest";
import { CUSTOM_GROUPS, DEFAULT_FIELDS, NOT_FOUND, getStandardReport, reportToCsv, runCustomReport } from "./reportsApi";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

test("Newly Updated Information has the Figma's columns and shows a blank previous value as Not Found", async () => {
  const report = await getStandardReport("updated");
  expect(report.columns.map((c) => c.label)).toEqual([
    "Entity", "Contact", "Field updated", "Previous value", "New value", "Last updated", "Updated by",
  ]);
  const row = report.rows.find((r) => r.entity === "Rio Linda Fire")!;
  expect(row.previous).toBe(NOT_FOUND);
  expect(row.next).toBe("tibarra@riolindafire.example.com");
});

test("Last 30 Days Records only has records added in the last 30 days, newest first", async () => {
  const report = await getStandardReport("new30");
  const names = report.rows.map((r) => r.entity);
  expect(names[0]).toBe("Rio Linda Fire");
  expect(names).toContain("Galt Fire Protection District");
  expect(names).not.toContain("Natomas Water Authority"); // added 40 days ago
  expect(names).not.toContain("Sacramento Metro Fire");
});

test("Last Seen Contact not found lists each record with the reason", async () => {
  const report = await getStandardReport("notFound");
  expect(report.columns.map((c) => c.label)).toEqual(["Entity", "Website URL", "Last checked", "Reason"]);
  expect(report.rows.find((r) => r.entity === "Hartley Water District")).toMatchObject({
    website: NOT_FOUND,
    reason: "No staff directory found on the website",
  });
});

test("a custom report has only the ticked columns, in the checklist's order", async () => {
  const report = await runCustomReport(["updatedBy", "entity", "email"]);
  expect(report.columns.map((c) => c.label)).toEqual(["Entity name", "Email", "Updated by (user or automated refresh)"]);
  expect(report.rows.length).toBeGreaterThan(5);
  expect(report.rows.find((r) => r.entity === "Folsom Water District")!.email).toBe(NOT_FOUND);
});

test("elements the database does not store yet are left out, even if asked for", async () => {
  const report = await runCustomReport(["entity", "mainPhone", "address"]);
  expect(report.columns.map((c) => c.key)).toEqual(["entity"]);
  const unavailable = CUSTOM_GROUPS.flatMap((g) => g.fields).filter((f) => !f.available).map((f) => f.key);
  expect(unavailable).toEqual(["mainPhone", "address"]);
});

test("the default ticks are all available elements", () => {
  const available = CUSTOM_GROUPS.flatMap((g) => g.fields).filter((f) => f.available).map((f) => f.key);
  for (const key of DEFAULT_FIELDS) expect(available).toContain(key);
});

test("the CSV has a header row, and quotes cells with commas, quotes or new lines", () => {
  const csv = reportToCsv({
    title: "T",
    columns: [{ key: "a", label: "Entity" }, { key: "b", label: "Note, with comma" }],
    rows: [{ a: "Fire", b: "5\" pipe, \"old\"" }, { a: "Water", b: "plain" }],
  });
  expect(csv).toBe('Entity,"Note, with comma"\r\nFire,"5"" pipe, ""old"""\r\nWater,plain\r\n');
});

test("on the real API the reports say they are not available yet", async () => {
  vi.stubEnv("VITE_USE_REAL_API", "true");
  vi.resetModules();
  const real = await import("./reportsApi");
  await expect(real.getStandardReport("updated")).rejects.toThrow("not available on the real API yet");
  await expect(real.runCustomReport(["entity"])).rejects.toThrow("not available on the real API yet");
});
