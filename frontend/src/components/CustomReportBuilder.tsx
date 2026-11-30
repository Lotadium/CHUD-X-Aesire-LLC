// Written with help from Claude Code (Sonnet 5.5) (AI assistant). Reviewed and tested by Irene Riva. See frontend/README.md → "AI assistance".
//
// "Create your own report" (CHUD-67, charter 2.3 h.ii): tick the data elements, then run the report or export it.
// Elements the database does not store yet (main phone, address) are shown but cannot be ticked.
import { Button, Card } from "./ui";
import { CUSTOM_GROUPS } from "../lib/reportsApi";

type Props = {
  selected: string[];
  onChange: (selected: string[]) => void;
  onRun: () => void;
  onExport: () => void;
};

const AVAILABLE = CUSTOM_GROUPS.flatMap((g) => g.fields).filter((f) => f.available).map((f) => f.key);

export default function CustomReportBuilder({ selected, onChange, onRun, onExport }: Props) {
  const none = selected.length === 0;
  const toggle = (key: string) => onChange(selected.includes(key) ? selected.filter((k) => k !== key) : [...selected, key]);
  const link = "text-sm font-semibold text-brand-strong underline-offset-2 hover:underline";

  return (
    <Card
      title="Create your own report"
      subtitle="Tick the data elements you want to include, then run the report."
      aside={
        <div className="flex gap-4">
          <button type="button" className={link} onClick={() => onChange(AVAILABLE)}>Select all</button>
          <button type="button" className={link} onClick={() => onChange([])}>Clear</button>
        </div>
      }
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {CUSTOM_GROUPS.map((group) => (
          <fieldset key={group.title} className="rounded-xl bg-slate-50 p-5">
            <legend className="px-1 text-xs font-semibold uppercase tracking-wide text-muted">{group.title}</legend>
            <div className="mt-1 space-y-2.5">
              {group.fields.map((f) => (
                <label key={f.key} className={`flex items-center gap-2.5 text-sm ${f.available ? "" : "text-muted"}`}>
                  <input
                    type="checkbox"
                    checked={f.available && selected.includes(f.key)}
                    disabled={!f.available}
                    onChange={() => toggle(f.key)}
                    className="h-4 w-4 accent-[var(--color-brand-strong)]"
                  />
                  {f.label}
                  {!f.available && <span className="text-xs">(not stored yet)</span>}
                </label>
              ))}
            </div>
          </fieldset>
        ))}
      </div>
      <p className="mt-4 text-xs text-muted">The full list will include all ~20 data elements of a record once the field names are confirmed.</p>
      {none && <p role="status" className="mt-2 text-sm text-amber-800">Tick at least one data element to run the report.</p>}
      <div className="mt-5 flex flex-wrap justify-end gap-3">
        <Button type="button" variant="secondary" onClick={onExport} disabled={none}>Export to Excel</Button>
        <Button type="button" onClick={onRun} disabled={none}>Run report</Button>
      </div>
    </Card>
  );
}
