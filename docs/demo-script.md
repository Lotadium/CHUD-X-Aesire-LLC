# Fall demo script (CHUD-53)

The demo path for the in-class demo (Dec 7) and the showcase (Dec 11): **search a contact → open the record →
review its website → refresh it → show its history**. About 5 minutes. Rehearsed under CHUD-60. Steps 1 to 6
(without 3b, which changes the sample data) are also checked automatically, twice in a row, by
`frontend/src/demoPath.test.tsx`.

## Before the demo

1. Use the **sample data** (the default). In `frontend/`, make sure there is no `.env.local`, or that it does not set
   `VITE_USE_REAL_API=true`. The sample data is made up (example.com addresses, 555 phone numbers), so no real client
   records are shown and no web search credit is used.
2. Start the app:

   ```bash
   cd frontend
   npm install      # first time only
   npm run dev      # http://localhost:5173
   ```

3. Open `http://localhost:5173` in a fresh tab, at a window size the room can read (zoom 125%).
4. Reload the page right before presenting. The sample data resets on reload, so a rehearsal's changes are gone.

## The path

| # | Do | Say | They should see |
|---|---|---|---|
| 0 | Start on **Home** | "Aesire keeps contact records for public agencies across California. Today staff update them by hand. This app keeps them current." | The three action cards, the menu across the top |
| 1 | **Search** in the menu. Type `Okafor`, click **Search** | "Staff can search by name, job title, organization or field of work." | One result: **Sam Okafor**, District Engineer, Natomas Water Authority. Search is underlined in the menu |
| 2 | Click **Sam Okafor** | "Each result opens the organization's record." | The **Natomas Water Authority** record page: domain Water, its contacts, **Needs review · 2 suggestions** next to "Website on file". Records is underlined |
| 3 | Click **Needs review · 2 suggestions** | "The app searched the web for this agency's website, but wasn't sure which result was official, so a person decides." | The **Website match review** screen; Review is underlined. Pick a suggestion to show the choices, then use the browser's **Back** button |
| 3b | Back on the record, click **Edit**, type `https://www.natomaswater.example.com` in **Website URL**, click **Save changes** | "Staff can also enter the website themselves. Every change is kept as a new version." | "Saved"; the website shows as **Entered manually** and **Needs review** is gone |
| 4 | Back on the record page (browser **Back**), click **Refresh** | "Refresh re-checks the record against the agency's website and updates it in place, without duplicates." | The button reads "Refreshing…", then **Refreshed: …** |
| 5 | Scroll to **Record history** | "Nothing is ever deleted. Each saved version shows when, who, and what changed." | The version from step 3b: Website **Not Found → https://www.natomaswater.example.com** |
| 6 | Click **Open activity log for this record** | "The activity log shows everything that happened to the records, filtered here to this agency." | The Activity log, with the Entity filter set; Activity log is underlined |
| 7 (optional) | **Refresh** in the menu, click **Refresh** | "Staff can also refresh every record at once." | The progress bar, then the pop-up: "7 records couldn't be verified". **Review records** opens the full results with reasons |

## If something goes wrong

- **A screen shows an error banner:** you are probably on the real API. Stop the server, remove `frontend/.env.local`
  (or set `VITE_USE_REAL_API=false`), run `npm run dev` again and reload.
- **The search finds nothing:** clear the filters (**Clear filters**) and search `Okafor` again.
- **Step 3b's website is already saved** (from a rehearsal): reload the page to reset the sample data.
- **Anything else:** reload and continue from the step you were on. Every screen has its own address
  (for example `#/records/8`), so you can type it in directly.

## Known gaps (Sprint 4)

- **The review screen shows its own sample entities**, not Natomas Water Authority, and saving there does not change
  the record. That is why step 3b saves the website on the entity form instead. Written down as a bug ticket for the
  review screen (CHUD-55).
- **Search + Update** in the Refresh page's "Missing information?" form does nothing yet (bug ticket, CHUD-37).
- **Leaving the Refresh page during a full refresh stops it** without a warning. Let step 7 finish before clicking
  anything else.
