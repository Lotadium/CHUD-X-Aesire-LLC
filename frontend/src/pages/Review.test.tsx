// Written with help from Claude Code (Sonnet 5.5) (AI assistant). Reviewed and tested by Irene Riva. See frontend/README.md → "AI assistance".
// Tests for the website match review screen (CHUD-55), which uses its own sample data until the review endpoints exist.
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test } from "vitest";
import App from "../App";
import Review from "./Review";

afterEach(() => {
  window.location.hash = "";
});

test("shows a count and a card for each entity that needs review", async () => {
  render(<Review />);
  expect(await screen.findByText("3 need review")).toBeInTheDocument();
  expect(screen.getByText("Harbor Street Bakery")).toBeInTheDocument();
  expect(screen.getByText("Delgado & Park LLP")).toBeInTheDocument();
  expect(screen.getByText("Northwind Community Garden")).toBeInTheDocument();
});

test("save stays off until a choice is made, then saves and removes the card", async () => {
  const user = userEvent.setup();
  render(<Review />);
  const card = (await screen.findByText("Harbor Street Bakery")).closest("section")!;
  const save = within(card).getByRole("button", { name: /save/i });
  expect(save).toBeDisabled();

  await user.click(within(card).getByRole("radio", { name: /Fresh bread daily/ }));
  expect(save).toBeEnabled();
  await user.click(save);

  expect(await screen.findByText("2 need review", undefined, { timeout: 3000 })).toBeInTheDocument();
  expect(screen.queryByText("Harbor Street Bakery")).not.toBeInTheDocument();
});

test("a manual address must be a valid web address", async () => {
  const user = userEvent.setup();
  render(<Review />);
  const card = (await screen.findByText("Delgado & Park LLP")).closest("section")!;
  await user.click(within(card).getByRole("radio", { name: /Enter a URL manually/ }));
  await user.type(within(card).getByLabelText("Website URL"), "not a web address");
  await user.click(within(card).getByRole("button", { name: /save/i }));
  expect(await within(card).findByText(/Enter a valid web address/)).toBeInTheDocument();
  expect(screen.getByText("3 need review")).toBeInTheDocument(); // nothing was saved
});

test("marking 'No website found' saves and removes the card", async () => {
  const user = userEvent.setup();
  render(<Review />);
  const card = (await screen.findByText("Northwind Community Garden")).closest("section")!;
  await user.click(within(card).getByRole("radio", { name: /No website found/ }));
  await user.click(within(card).getByRole("button", { name: /save/i }));
  expect(await screen.findByText("2 need review", undefined, { timeout: 3000 })).toBeInTheDocument();
});

test("the Review menu item opens this screen", async () => {
  window.location.hash = "#/review";
  render(<App />);
  expect(await screen.findByRole("heading", { level: 1, name: "Website match review" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Review" })).toHaveAttribute("aria-current", "page");
  expect(screen.getAllByRole("main")).toHaveLength(1); // the app shell's, not a second one
});
