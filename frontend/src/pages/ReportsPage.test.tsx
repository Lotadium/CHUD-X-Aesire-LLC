// Written with help from Claude Code (Sonnet 5.5) (AI assistant). Reviewed and tested by Irene Riva. See frontend/README.md → "AI assistance".
// Tests for the Reports screen (CHUD-67). They use the fake reports, never the real backend.
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import ReportsPage from "./ReportsPage";

let created: Blob[] = [];
let clicked: string[] = [];

beforeEach(() => {
  created = [];
  clicked = [];
  URL.createObjectURL = vi.fn((blob: Blob) => {
    created.push(blob);
    return "blob:report";
  });
  URL.revokeObjectURL = vi.fn();
  vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) {
    clicked.push(this.download);
  });
});

afterEach(() => vi.restoreAllMocks());

const view = (name: string) => screen.getByRole("button", { name: `View report: ${name}` });

test("opens on the list of standard reports and the checklist with the Figma's default ticks", () => {
  render(<ReportsPage />);
  expect(screen.getByRole("heading", { level: 1, name: "Reports" })).toBeInTheDocument();
  for (const name of ["Newly Updated Information", "Last 30 Days Records", "Last Seen “Contact not found”"]) {
    expect(view(name)).toBeInTheDocument();
  }
  for (const ticked of ["Domain", "Entity name", "Contact name", "Title", "Last updated"]) {
    expect(screen.getByRole("checkbox", { name: ticked })).toBeChecked();
  }
  expect(screen.getByRole("checkbox", { name: "Email" })).not.toBeChecked();
});

test("a standard report shows its table, and the tabs switch between the three reports", async () => {
  const user = userEvent.setup();
  render(<ReportsPage />);
  await user.click(view("Newly Updated Information"));

  expect(await screen.findByRole("heading", { level: 1, name: "Newly Updated Information" })).toBeInTheDocument();
  expect(await screen.findByRole("cell", { name: "Sacramento Metro Fire" })).toBeInTheDocument();

  const tabs = screen.getByRole("navigation", { name: "Standard reports" });
  await user.click(within(tabs).getByRole("button", { name: "Last 30 Days Records" }));
  expect(await screen.findByRole("cell", { name: "Rio Linda Fire" })).toBeInTheDocument();
  expect(screen.queryByRole("cell", { name: "Sacramento Metro Fire" })).not.toBeInTheDocument();
  expect(within(tabs).getByRole("button", { name: "Last 30 Days Records" })).toHaveAttribute("aria-current", "page");

  await user.click(within(tabs).getByRole("button", { name: /Contact not found/ }));
  expect(await screen.findByRole("cell", { name: "No staff directory found on the website" })).toBeInTheDocument();
});

test("Back to reports returns to the list", async () => {
  const user = userEvent.setup();
  render(<ReportsPage />);
  await user.click(view("Last 30 Days Records"));
  await screen.findByRole("cell", { name: "Rio Linda Fire" });
  await user.click(screen.getByRole("button", { name: "Back to reports" }));
  expect(screen.getByRole("heading", { level: 1, name: "Reports" })).toBeInTheDocument();
  expect(view("Last 30 Days Records")).toBeInTheDocument();
});

test("a custom report has only the ticked columns and says which fields were chosen", async () => {
  const user = userEvent.setup();
  render(<ReportsPage />);
  await user.click(screen.getByRole("button", { name: "Clear" }));
  await user.click(screen.getByRole("checkbox", { name: "Entity name" }));
  await user.click(screen.getByRole("checkbox", { name: "Email" }));
  await user.click(screen.getByRole("button", { name: "Run report" }));

  expect(await screen.findByRole("heading", { level: 1, name: "Custom report" })).toBeInTheDocument();
  expect(screen.getByText("Fields chosen: Entity name, Email")).toBeInTheDocument();
  const headers = (await screen.findAllByRole("columnheader")).map((h) => h.textContent);
  expect(headers).toEqual(["Entity name", "Email"]);
  expect(screen.getAllByText("Not Found").length).toBeGreaterThan(0); // a contact without an email
});

test("Select all ticks every available element, and the unavailable ones cannot be ticked", async () => {
  const user = userEvent.setup();
  render(<ReportsPage />);
  await user.click(screen.getByRole("button", { name: "Select all" }));
  expect(screen.getByRole("checkbox", { name: "Website URL" })).toBeChecked();
  expect(screen.getByRole("checkbox", { name: /Main phone/ })).toBeDisabled();
  expect(screen.getByRole("checkbox", { name: /Address/ })).toBeDisabled();
});

test("with nothing ticked, Run report and Export are off and a hint says why", async () => {
  const user = userEvent.setup();
  render(<ReportsPage />);
  await user.click(screen.getByRole("button", { name: "Clear" }));
  expect(screen.getByRole("button", { name: "Run report" })).toBeDisabled();
  expect(screen.getByRole("button", { name: "Export to Excel" })).toBeDisabled();
  expect(screen.getByText("Tick at least one data element to run the report.")).toBeInTheDocument();
});

test("Export to Excel on a standard report downloads a .csv file", async () => {
  const user = userEvent.setup();
  render(<ReportsPage />);
  await user.click(view("Last Seen “Contact not found”"));
  await screen.findByRole("cell", { name: "Hartley Water District" });

  await user.click(screen.getAllByRole("button", { name: "Export to Excel" })[0]);
  expect(created).toHaveLength(1);
  expect(clicked).toEqual(["last-seen-contact-not-found.csv"]);
});

test("Export to Excel from the checklist downloads the custom report without leaving the page", async () => {
  const user = userEvent.setup();
  render(<ReportsPage />);
  await user.click(screen.getByRole("button", { name: "Export to Excel" }));
  await vi.waitFor(() => expect(clicked).toEqual(["custom-report.csv"]));
  expect(screen.getByRole("heading", { level: 1, name: "Reports" })).toBeInTheDocument();
});
