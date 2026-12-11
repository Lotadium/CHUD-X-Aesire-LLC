// Written with help from Claude Code (Opus 5.5) (AI assistant). Reviewed and tested by Ryan Griffiths. See frontend/README.md → "AI assistance".
//
// (CHUD-60): The fall demo path (CHUD-53), run twice in a row like the demo rehearsal:
// search a contact → open the record → review its website → refresh it → its history and activity log.
// It uses the fake API's sample data (docs/demo-script.md follows the same steps). The activity log calls
// the server directly, so fetch is stubbed with an empty answer.
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import App from "./App";

const nav = () => screen.getByRole("navigation", { name: "Main" });
const title = (name: string | RegExp) => screen.findByRole("heading", { level: 1, name });

function expectCurrent(label: string) {
  const current = within(nav()).getAllByRole("link").filter((link) => link.getAttribute("aria-current") === "page");
  expect(current.map((link) => link.textContent)).toEqual([label]);
}

beforeEach(() => {
  window.location.hash = "";
  vi.stubGlobal("fetch", vi.fn(() => Promise.resolve(new Response(JSON.stringify({ data: [], total: 0 })))));
});

afterEach(() => {
  vi.unstubAllGlobals();
  window.location.hash = "";
});

test("the demo path runs start to finish twice without errors", { timeout: 30000 }, async () => {
  const user = userEvent.setup();
  render(<App />);

  for (let run = 1; run <= 2; run++) {
    // Start from Home each time
    await user.click(within(nav()).getByRole("link", { name: "Home" }));
    await title("Client Tracking App");

    // 1. Search for a contact
    await user.click(within(nav()).getByRole("link", { name: "Search" }));
    await title("Search");
    expectCurrent("Search");
    const box = screen.getByLabelText("Search");
    await user.clear(box);
    await user.type(box, "Okafor");
    await user.click(screen.getByRole("button", { name: "Search" }));

    // 2. Open the record from the result
    await user.click(await screen.findByRole("link", { name: "Sam Okafor" }));
    expect(await title("Natomas Water Authority")).toBeInTheDocument();
    expect(window.location.hash).toBe("#/records/8");
    expectCurrent("Records");

    // 3. Review its website: the "Needs review" badge opens the review screen, and back returns to the record
    await user.click(screen.getByRole("link", { name: /^Needs review/ }));
    expect(await title("Website match review")).toBeInTheDocument();
    expect(window.location.hash).toBe("#/review/website/8");
    expectCurrent("Review");
    act(() => window.history.back());
    expect(await title("Natomas Water Authority")).toBeInTheDocument();

    // 4. Refresh the record and see the result
    await user.click(screen.getByRole("button", { name: "Refresh" }));
    expect(await screen.findByText(/^Refreshed:/, undefined, { timeout: 5000 })).toBeInTheDocument();

    // 5. Its history, then the activity log filtered to it
    expect(screen.getByRole("heading", { name: "Record history" })).toBeInTheDocument();
    await user.click(screen.getByRole("link", { name: "Open activity log for this record" }));
    expect(await title("Activity log")).toBeInTheDocument();
    expect(window.location.hash).toBe("#/activity/8");
    expectCurrent("Activity log");
  }

  expect(screen.queryByRole("alert")).not.toBeInTheDocument(); // no error banner on the last screen
});
