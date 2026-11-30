// Written with help from Claude Code (Sonnet 5.5) (AI assistant). Reviewed and tested by Irene Riva. See frontend/README.md → "AI assistance".
// Tests for the Home page (CHUD-66). That the app opens on Home and that Home is first in the menu is tested in App.test.tsx.
import { render, screen, within } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import App from "../App";
import HomePage from "./HomePage";

afterEach(() => {
  window.location.hash = "";
});

test("shows the title and a card for each action", () => {
  render(<HomePage />);
  expect(screen.getByRole("heading", { name: "Client Tracking App" })).toBeInTheDocument();
  expect(screen.getByText("Choose an action to get started.")).toBeInTheDocument();
  expect(screen.getByText("Verify and update existing records against their current sources.")).toBeInTheDocument();
  expect(screen.getByText("Add a new entity by searching its name or website.")).toBeInTheDocument();
  expect(screen.getByText("View updated, recent, and unresolved record summaries.")).toBeInTheDocument();
});

test("the Refresh and Reports cards open their screens", () => {
  render(<HomePage />);
  expect(screen.getByRole("link", { name: "Open Refresh" })).toHaveAttribute("href", "#/refresh");
  expect(screen.getByRole("link", { name: "Open Reports" })).toHaveAttribute("href", "#/reports");
});

test("the New Record card is not built yet, so it says Coming soon instead of linking anywhere", () => {
  render(<HomePage />);
  expect(screen.queryByRole("link", { name: "Open New Record" })).not.toBeInTheDocument();
  const card = screen.getByRole("group", { name: "New Record (coming soon)" });
  expect(within(card).getByText("Coming soon")).toBeInTheDocument();
});

test("the Home card for Refresh works from the app: it opens the Refresh screen", async () => {
  window.location.hash = "#/home";
  render(<App />);
  expect(screen.getByRole("link", { name: "Open Refresh" })).toHaveAttribute("href", "#/refresh");
});
