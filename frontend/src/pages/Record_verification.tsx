import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import '../index.css';

type Reason = "no_website" | "site_unreachable" | "no_contact_name" | "contact_not_found";

interface RecordItem {
  id: string;
  entityName: string;
  domain: string;
  flag: { reason: Reason; lastCheckedAt: string };
}

type RecheckResult =
  | { verified: true }
  | { verified: false; reason: Reason; lastCheckedAt: string };

type LoadState = "loading" | "ready" | "error";

interface Status {
  text: string;
  bad: boolean;
}

const USE_MOCK = true;
const API_BASE = "";
const LIST_URL = `${API_BASE}/api/records?flagged=true`; // assumed
const RECHECK_URL = (id: string): string =>
  `${API_BASE}/api/records/${encodeURIComponent(id)}/recheck`; // assumed

const REASONS: Record<Reason, string> = {
  no_website: "No website",
  site_unreachable: "Site unreachable",
  no_contact_name: "No contact name",
  contact_not_found: "Contact not found",
};

const daysAgo = (n: number): string => new Date(Date.now() - n * 864e5).toISOString();

const MOCK: RecordItem[] = [
  { id: "r-1", entityName: "PLACEHOLDER", domain: "", flag: { reason: "no_website", lastCheckedAt: daysAgo(0) } },
  { id: "r-2", entityName: "PLACEHOLDER", domain: "delgadopark-down.law", flag: { reason: "site_unreachable", lastCheckedAt: daysAgo(0) } },
  { id: "r-3", entityName: "", domain: "northwindgarden.org", flag: { reason: "no_contact_name", lastCheckedAt: daysAgo(0) } },
  { id: "r-4", entityName: "PLACEHOLDER", domain: "cedarclinic.com", flag: { reason: "contact_not_found", lastCheckedAt: daysAgo(0) } },
  { id: "r-5", entityName: "PLACEHOLDER", domain: "", flag: { reason: "no_website", lastCheckedAt: daysAgo(1) } },
  { id: "r-6", entityName: "PLACEHOLDER", domain: "pikerowe-down.com", flag: { reason: "site_unreachable", lastCheckedAt: daysAgo(1) } },
  { id: "r-7", entityName: "PLACEHOLDER", domain: "summitroofing.net", flag: { reason: "contact_not_found", lastCheckedAt: daysAgo(1) } },
];

const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

const api = {
  async list(): Promise<RecordItem[]> {
    if (USE_MOCK) {
      await sleep(300);
      return structuredClone(MOCK);
    }
    const r = await fetch(LIST_URL, { headers: { Accept: "application/json" } });
    if (!r.ok) throw new Error(`Could not load records (${r.status})`);
    return r.json();
  },
  async recheck(id: string, domain: string, entityName: string): Promise<RecheckResult> {
    if (USE_MOCK) {
      // mock rules so every state can be demoed
      await sleep(600);
      const now = new Date().toISOString();
      if (domain.includes("down")) return { verified: false, reason: "site_unreachable", lastCheckedAt: now };
      if (/unknown/i.test(entityName)) return { verified: false, reason: "contact_not_found", lastCheckedAt: now };
      return { verified: true };
    }
    const r = await fetch(RECHECK_URL(id), {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ domain, entityName }),
    });
    if (!r.ok) throw new Error(`Search failed (${r.status})`);
    return r.json();
  },
};

const PREVIEW = 4;
const fmtDate = (iso: string): string =>
  new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" });

export default function RecordVerification() {
  const [records, setRecords] = useState<RecordItem[]>([]);
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [loadError, setLoadError] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [leavingId, setLeavingId] = useState<string | null>(null);

  const [domain, setDomain] = useState("");
  const [entity, setEntity] = useState("");
  const [domainErr, setDomainErr] = useState("");
  const [entityErr, setEntityErr] = useState("");
  const [status, setStatus] = useState<Status>({ text: "", bad: false });
  const [submitting, setSubmitting] = useState(false);

  // Initial load
  useEffect(() => {
    let cancelled = false;
    api
      .list()
      .then((data) => {
        if (cancelled) return;
        setRecords(data);
        setLoadState("ready");
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        setLoadError(e instanceof Error ? e.message : "Could not load records.");
        setLoadState("error");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const n = records.length;
  const countText =
    loadState === "loading" ? "…" : loadState === "error" ? "–" : n === 1 ? "1 record needs attention" : `${n} records need attention`;
  const showEmpty = loadState === "ready" && n === 0;
  const selected = records.find((r) => r.id === selectedId) ?? null;
  const shown = expanded ? records : records.slice(0, PREVIEW);
  const hiddenCount = n - shown.length;

  function select(rec: RecordItem | null): void {
    setSelectedId(rec ? rec.id : null);
    if (!rec) return;
    setDomain(rec.domain || "");
    setEntity(rec.entityName || "");
    setStatus({ text: "", bad: false });
    setDomainErr("");
    setEntityErr("");
  }

  function validate(): boolean {
    const dErr = domain.trim() ? "" : "Required to verify this record";
    const eErr = entity.trim() ? "" : "Required to verify this record";
    setDomainErr(dErr);
    setEntityErr(eErr);
    return !dErr && !eErr;
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    if (!validate()) return;
    const r = selected;
    if (!r) return;
    const d = domain.trim();
    const en = entity.trim();

    setSubmitting(true);
    setStatus({ text: "Searching…", bad: false });
    try {
      const res = await api.recheck(r.id, d, en);
      if (res.verified) {
        // flag clears, record drops off
        const idx = records.findIndex((x) => x.id === r.id);
        const remaining = records.filter((x) => x.id !== r.id);
        const next = remaining[idx] ?? remaining[idx - 1] ?? null;
        setLeavingId(r.id);
        await sleep(250);
        // functional update so edits made during the awaits aren't overwritten
        setRecords((prev) => prev.filter((x) => x.id !== r.id));
        setLeavingId(null);
        select(next);
      } else {
        // still unverified: new reason + date stored
        setRecords((prev) =>
          prev.map((x) =>
            x.id === r.id
              ? { ...x, domain: d, entityName: en, flag: { reason: res.reason, lastCheckedAt: res.lastCheckedAt } }
              : x
          )
        );
        setStatus({
          text: `Still not verified: ${REASONS[res.reason]}. Adjust the fields and try again.`,
          bad: true,
        });
      }
    } catch (err: unknown) {
      setStatus({ text: err instanceof Error ? err.message : "Search failed. Try again.", bad: true });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main>
      <header>
        <h1>Review records</h1>
        <span className="count" aria-live="polite">{countText}</span>
      </header>
      <p className="sub">
        The refresh couldn't verify these records. Select one, correct the Domain and Entity's name, then search again.
      </p>

      {loadState === "error" && (
        <div className="banner" role="alert">{loadError}</div>
      )}

      {!showEmpty && (
        <div className="layout">
          <section className="panel" aria-labelledby="listTitle">
            <h2 id="listTitle">
              <span>{loadState === "ready" ? countText : "Records need attention"}</span>
            </h2>
            <ul className="records">
              {shown.map((r) => (
                <li key={r.id}>
                  <button
                    type="button"
                    className={`rec${leavingId === r.id ? " leaving" : ""}`}
                    aria-current={r.id === selectedId ? "true" : "false"}
                    onClick={() => select(r)}
                  >
                    <div className="top">
                      <span className="name">{r.entityName || "(no name)"}</span>
                      <span className={`badge b-${r.flag.reason}`}>{REASONS[r.flag.reason]}</span>
                    </div>
                    <div className="meta">
                      {r.domain || "no domain"} · checked {fmtDate(r.flag.lastCheckedAt)}
                    </div>
                  </button>
                </li>
              ))}
              {hiddenCount > 0 && (
                <li>
                  <button type="button" className="rec more" onClick={() => setExpanded(true)}>
                    + {hiddenCount} more record{hiddenCount === 1 ? "" : "s"}
                  </button>
                </li>
              )}
            </ul>
          </section>

          <section className="panel" aria-labelledby="edTitle">
            <h2 id="edTitle">Fix record</h2>
            {!selected && <p className="hint">Select a record from the list.</p>}
            {selected && (
              <form onSubmit={handleSubmit} noValidate>
                <label className="f">
                  Domain
                  <input
                    type="text"
                    inputMode="url"
                    placeholder="example.com"
                    autoComplete="off"
                    value={domain}
                    aria-invalid={domainErr ? "true" : undefined}
                    onChange={(e) => {
                      setDomain(e.target.value);
                      setDomainErr("");
                    }}
                  />
                  <div className="err">{domainErr}</div>
                </label>
                <label className="f">
                  Entity's name
                  <input
                    type="text"
                    placeholder="Name as it should appear"
                    autoComplete="off"
                    value={entity}
                    aria-invalid={entityErr ? "true" : undefined}
                    onChange={(e) => {
                      setEntity(e.target.value);
                      setEntityErr("");
                    }}
                  />
                  <div className="err">{entityErr}</div>
                </label>
                <div className="actions">
                  <button className="primary" type="submit" disabled={submitting}>
                    Search + Update
                  </button>
                  <span className={`status${status.bad ? " bad" : ""}`} role="status">
                    {status.text}
                  </span>
                </div>
              </form>
            )}
          </section>
        </div>
      )}

      {showEmpty && (
        <div className="empty">
          <strong>All caught up</strong>
          No records need attention right now.
        </div>
      )}
    </main>
  );
}