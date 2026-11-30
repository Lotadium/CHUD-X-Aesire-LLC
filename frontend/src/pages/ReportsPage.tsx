// Written with help from Claude Code (Sonnet 5.5) (AI assistant). Reviewed and tested by Irene Riva. See frontend/README.md → "AI assistance".
//
// Reports screen (CHUD-67, charter 2.3 h), from the Figma "Screen 4 (Reports)": choose one of three standard
// reports, or tick the data elements for your own, and export the result to Excel. It stays on #/reports and
// moves between its views inside the page.
import { useEffect, useState } from "react";
import { Button, Card, ErrorBanner, PageHeader } from "../components/ui";
import CustomReportBuilder from "../components/CustomReportBuilder";
import ReportTable from "../components/ReportTable";
import {
  CUSTOM_GROUPS, DEFAULT_FIELDS, STANDARD_REPORTS, downloadReport, getStandardReport, runCustomReport,
} from "../lib/reportsApi";
import type { Report, StandardReportId } from "../lib/reportsApi";

type View = { kind: "choose" } | { kind: "standard"; id: StandardReportId } | { kind: "custom"; fields: string[] };

const errorText = (err: unknown) => (err instanceof Error ? err.message : "Could not load the report.");

export default function ReportsPage() {
  const [view, setView] = useState<View>({ kind: "choose" });
  const [selected, setSelected] = useState<string[]>(DEFAULT_FIELDS);
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState("");

  // Load the report for the view being shown (nothing to load on the "choose" view)
  useEffect(() => {
    if (view.kind === "choose") return;
    let cancelled = false;
    setReport(null);
    setError("");
    const request = view.kind === "standard" ? getStandardReport(view.id) : runCustomReport(view.fields);
    request
      .then((r) => { if (!cancelled) setReport(r); })
      .catch((err) => { if (!cancelled) setError(errorText(err)); });
    return () => { cancelled = true; };
  }, [view]);

  async function exportCustom() {
    try {
      downloadReport(await runCustomReport(selected));
    } catch (err) {
      setError(errorText(err));
    }
  }

  const builder = (
    <CustomReportBuilder
      selected={selected}
      onChange={setSelected}
      onRun={() => setView({ kind: "custom", fields: selected })}
      onExport={exportCustom}
    />
  );

  // ---- Choose a report ----
  if (view.kind === "choose") {
    return (
      <div className="space-y-6">
        <PageHeader crumbs={["Records", "Reports"]} title="Reports" subtitle="Please choose one of the following" />
        {error !== "" && <ErrorBanner text={error} />}
        <h2 className="text-lg font-semibold">Standard reports</h2>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {STANDARD_REPORTS.map((r) => (
            <section key={r.id} aria-label={r.title} className="rounded-xl border border-line bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold">{r.title}</h3>
              <p className="mt-2 text-sm text-muted">{r.description}</p>
              <button
                type="button"
                onClick={() => setView({ kind: "standard", id: r.id })}
                aria-label={`View report: ${r.title}`}
                className="mt-4 text-sm font-semibold text-brand-strong underline-offset-2 hover:underline"
              >
                View report <span aria-hidden="true">→</span>
              </button>
            </section>
          ))}
        </div>
        {builder}
      </div>
    );
  }

  // ---- One report: a standard one or the custom one ----
  const title = view.kind === "standard" ? STANDARD_REPORTS.find((r) => r.id === view.id)!.title : "Custom report";
  const chosen = view.kind === "custom"
    ? CUSTOM_GROUPS.flatMap((g) => g.fields).filter((f) => view.fields.includes(f.key) && f.available).map((f) => f.label)
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageHeader crumbs={["Records", "Reports", title]} title={title} subtitle={view.kind === "custom" ? `Fields chosen: ${chosen.join(", ")}` : "Sample data"} />
        <div className="flex gap-3">
          <Button type="button" variant="secondary" onClick={() => setView({ kind: "choose" })}>Back to reports</Button>
          <Button type="button" onClick={() => report && downloadReport(report)} disabled={report === null}>Export to Excel</Button>
        </div>
      </div>

      {view.kind === "standard" && (
        <nav aria-label="Standard reports" className="flex flex-wrap gap-2">
          {STANDARD_REPORTS.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setView({ kind: "standard", id: r.id })}
              aria-current={view.id === r.id ? "page" : undefined}
              className={`rounded-full border px-4 py-1.5 text-sm font-medium ${
                view.id === r.id ? "border-brand bg-brand text-ink" : "border-line bg-white text-ink hover:bg-slate-50"
              }`}
            >
              {r.title}
            </button>
          ))}
        </nav>
      )}

      {error !== "" && <ErrorBanner text={error} />}
      {error === "" && report === null && (
        <Card title="Loading the report…">
          <p role="status" className="text-sm text-muted">Getting the records.</p>
        </Card>
      )}
      {report !== null && <ReportTable report={report} />}
      {report !== null && <p className="text-xs text-muted">Sample data shown for design purposes only.</p>}

      {view.kind === "standard" && builder}
    </div>
  );
}
