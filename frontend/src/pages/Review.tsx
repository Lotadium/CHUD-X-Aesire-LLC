import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import "./Website_match_review.css";

interface Candidate {
  url: string;
  title: string;
}

interface Entity {
  id: string;
  name: string;
  location?: string;
  candidates: Candidate[];
}

type LoadState = "loading" | "ready" | "error";

interface Status {
  text: string;
  bad: boolean;
}

// mock up will change when correct info is applied
const USE_MOCK = true;
const API_BASE = ""; // e.g. "https://internal.example.com"
const LIST_URL = `${API_BASE}/api/entities?website_status=needs_review`; // CHUD-48 output (assumed)
const SAVE_URL = (id: string): string =>
  `${API_BASE}/api/entities/${encodeURIComponent(id)}/website`; // CHUD-30 (assumed)

/* Expected list response (assumed):
   [{ id, name, location?, candidates: [{ url, title }] }]
   Expected save request (assumed): PUT { website: "<url>" | null, status: "confirmed" | "none_found" } */

const MOCK_DATA: Entity[] = [
  {
    id: "e-101",
    name: "Harbor Street Bakery",
    location: "Portland, OR",
    candidates: [
      { url: "https://harborstreetbakery.com", title: "Harbor Street Bakery | Fresh bread daily" },
      { url: "https://harborstreet.net", title: "Harbor Street Properties" },
      { url: "https://yelp.com/biz/harbor-street-bakery-portland", title: "Harbor Street Bakery - Yelp" },
    ],
  },
  {
    id: "e-102",
    name: "Delgado & Park LLP",
    location: "Austin, TX",
    candidates: [
      { url: "https://delgadopark.law", title: "Delgado & Park LLP — Attorneys at Law" },
      { url: "https://delgadoandpark.com", title: "Domain for sale" },
    ],
  },
  { id: "e-103", name: "Northwind Community Garden", location: "Minneapolis, MN", candidates: [] },
];

const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

const api = {
  async list(): Promise<Entity[]> {
    if (USE_MOCK) {
      await sleep(300);
      return structuredClone(MOCK_DATA);
    }
    const r = await fetch(LIST_URL, { headers: { Accept: "application/json" } });
    if (!r.ok) throw new Error(`Could not load entities (${r.status})`);
    return r.json();
  },
  async save(id: string, website: string | null): Promise<void> {
    if (USE_MOCK) {
      await sleep(400);
      return;
    }
    const r = await fetch(SAVE_URL(id), {
      method: "PUT",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ website, status: website ? "confirmed" : "none_found" }),
    });
    if (!r.ok) throw new Error(`Save failed (${r.status})`);
  },
};

const MANUAL = "__manual";
const NONE = "__none";
const MAX_CANDIDATES = 3;
const LEAVE_MS = 250;

function normalizeUrl(raw: string): string | null {
  const v = raw.trim();
  if (!v) return null;
  try {
    const u = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(v) ? v : "https://" + v);
    if (!/^https?:$/.test(u.protocol) || !u.hostname.includes(".")) return null;
    return u.href;
  } catch {
    return null;
  }
}

interface EntityCardProps {
  entity: Entity;
  onSaved: (id: string) => void;
}

function EntityCard({ entity, onSaved }: EntityCardProps) {
  const groupName = `choice-${entity.id}`;
  const [choice, setChoice] = useState<string>("");
  const [manual, setManual] = useState("");
  const [manualErr, setManualErr] = useState("");
  const [saving, setSaving] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [status, setStatus] = useState<Status>({ text: "", bad: false });
  const manualRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  useEffect(() => {
    if (choice === MANUAL) manualRef.current?.focus({ preventScroll: true });
  }, [choice]);

  const canSave = choice !== "" && !(choice === MANUAL && !manual.trim());

  function pick(value: string): void {
    setChoice(value);
    setManualErr("");
  }

  async function handleSave(): Promise<void> {
    let website: string | null;
    if (choice === NONE) {
      website = null;
    } else if (choice === MANUAL) {
      website = normalizeUrl(manual);
      if (!website) {
        setManualErr("Enter a valid web address, e.g. https://example.com");
        return;
      }
    } else {
      website = choice;
    }

    setSaving(true);
    setStatus({ text: "Saving…", bad: false });
    try {
      await api.save(entity.id, website);
      setLeaving(true);
      timerRef.current = window.setTimeout(() => onSaved(entity.id), LEAVE_MS);
    } catch (err: unknown) {
      setSaving(false);
      setStatus({ text: err instanceof Error ? err.message : "Save failed. Try again.", bad: true });
    }
  }

  return (
    <section className={`card${leaving ? " leaving" : ""}`}>
      <h2>{entity.name}</h2>
      <div className="meta">{[entity.location, `ID ${entity.id}`].filter(Boolean).join(" · ")}</div>

      <fieldset disabled={saving}>
        <legend>{`Website for ${entity.name}`}</legend>

        {(entity.candidates || []).slice(0, MAX_CANDIDATES).map((c) => (
          <label className="opt" key={c.url}>
            <input
              type="radio"
              name={groupName}
              value={c.url}
              checked={choice === c.url}
              onChange={() => pick(c.url)}
            />
            <div className="body">
              <div className="title">{c.title || "(no title)"}</div>
              <div className="url">{c.url}</div>
            </div>
            <a
              className="open"
              href={c.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open ${c.title || c.url} in a new tab`}
              onClick={(e) => e.stopPropagation()}
            >
              Open ↗
            </a>
          </label>
        ))}

        <label className="opt">
          <input
            type="radio"
            name={groupName}
            value={MANUAL}
            checked={choice === MANUAL}
            onChange={() => pick(MANUAL)}
          />
          <div className="body manual">
            <div className="title">Enter a URL manually</div>
            <input
              ref={manualRef}
              type="url"
              placeholder="https://example.com"
              aria-label="Website URL"
              disabled={choice !== MANUAL}
              value={manual}
              onChange={(e: ChangeEvent<HTMLInputElement>) => {
                setManual(e.target.value);
                setManualErr("");
              }}
            />
            <div className="err">{manualErr}</div>
          </div>
        </label>

        <label className="opt">
          <input
            type="radio"
            name={groupName}
            value={NONE}
            checked={choice === NONE}
            onChange={() => pick(NONE)}
          />
          <div className="body">
            <div className="title">No website found</div>
          </div>
        </label>
      </fieldset>

      <div className="actions">
        <button type="button" disabled={saving || !canSave} onClick={handleSave}>
          Save
        </button>
        <span className={`status${status.bad ? " bad" : ""}`} role="status">
          {status.text}
        </span>
      </div>
    </section>
  );
}

export default function WebsiteMatchReview() {
  const [entities, setEntities] = useState<Entity[]>([]);
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let cancelled = false;
    api
      .list()
      .then((data) => {
        if (cancelled) return;
        setEntities(data);
        setLoadState("ready");
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        setLoadError(e instanceof Error ? e.message : "Could not load entities.");
        setLoadState("error");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const n = entities.length;
  const countText =
    loadState === "loading" ? "…" : loadState === "error" ? "–" : n === 1 ? "1 needs review" : `${n} need review`;
  const showEmpty = loadState === "ready" && n === 0;

  function handleSaved(id: string): void {
    setEntities((prev) => prev.filter((e) => e.id !== id));
  }

  return (
    <div className="wmr">
      <div className="page">
        <header>
          <h1>Website match review</h1>
          <span className="count" aria-live="polite">{countText}</span>
        </header>
        <p className="sub">
          Entities whose website match was flagged as low-confidence. Pick the correct site, enter one manually, or mark
          that none was found.
        </p>

        {loadState === "error" && (
          <div className="banner" role="alert">{loadError}</div>
        )}

        <div>
          {entities.map((e) => (
            <EntityCard key={e.id} entity={e} onSaved={handleSaved} />
          ))}
        </div>

        {showEmpty && (
          <div className="empty">
            <strong>All caught up</strong>
            No entities need website review right now.
          </div>
        )}
      </div>
    </div>
  );
}