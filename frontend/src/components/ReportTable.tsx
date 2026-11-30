// Written with help from Claude Code (Sonnet 5.5) (AI assistant). Reviewed and tested by Irene Riva. See frontend/README.md → "AI assistance".
//
// The table in a report (CHUD-67), from the Figma Reports screens. Every cell is text; blank values are already
// "Not Found" (charter 2.3 e.v) by the time they get here.
import type { Report } from "../lib/reportsApi";

export default function ReportTable({ report }: { report: Report }) {
  if (report.rows.length === 0) {
    return <p role="status" className="rounded-xl border border-line bg-white p-6 text-sm text-muted">No records match this report.</p>;
  }
  return (
    <div className="overflow-x-auto rounded-xl border border-line bg-white">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">{report.title}</caption>
        <thead className="border-b border-line bg-slate-50 text-xs uppercase tracking-wide text-muted">
          <tr>
            {report.columns.map((c) => (
              <th key={c.key} scope="col" className="px-4 py-3 font-semibold">{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {report.rows.map((row, i) => (
            <tr key={i} className="border-b border-line last:border-0">
              {report.columns.map((c) => (
                <td key={c.key} className="px-4 py-3">{row[c.key]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
