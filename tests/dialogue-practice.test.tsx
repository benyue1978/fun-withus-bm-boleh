import { afterEach, expect, test, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { DialoguePractice } from "../src/components/DialoguePractice";

const data = {
  packChecksum: "checksum",
  references: [{ url: "https://example.com", label: "Source" }],
  lessons: [{ editionId: "l01", theme: "Greetings", nodes: [
    { id: "start", scene: "Morning", choices: [
      { text: "Selamat pagi", feedback: "Fits", accepted: true, next: "end" },
      { text: "Selamat malam", feedback: "Try again", accepted: false, next: null },
    ] },
    { id: "end", scene: "Farewell", choices: [
      { text: "Jumpa lagi", feedback: "Fits", accepted: true, next: null },
      { text: "No", feedback: "Try again", accepted: false, next: null },
    ] },
  ] }],
};
afterEach(() => vi.unstubAllGlobals());
test("dialogue binds the edition and checksum and supports retry and completion", () => {
  vi.stubGlobal("__DIALOGUE_DATA__", data);
  const { rerender } = render(<DialoguePractice locale="ms-MY" editionId="l01" checksum="old" />);
  expect(screen.queryByText("Practice a conversation")).toBeNull();
  rerender(<DialoguePractice locale="ms-MY" editionId="l01" checksum="checksum" />);
  fireEvent.click(screen.getByText("Practice a conversation"));
  fireEvent.click(screen.getByLabelText("Selamat malam"));
  fireEvent.click(screen.getByText("Check response"));
  expect(screen.getByRole("status").textContent).toBe("Try again");
  fireEvent.click(screen.getByLabelText("Selamat pagi"));
  fireEvent.click(screen.getByText("Check response"));
  fireEvent.click(screen.getByText("Continue dialogue"));
  expect(screen.getByText("Farewell")).toBeTruthy();
  fireEvent.click(screen.getByLabelText("Jumpa lagi"));
  fireEvent.click(screen.getByText("Check response"));
  fireEvent.click(screen.getByText("Continue dialogue"));
  expect(screen.getByText("Dialogue complete")).toBeTruthy();
  fireEvent.click(screen.getByText("Practice again"));
  expect(screen.getByText("Morning")).toBeTruthy();
  fireEvent.click(screen.getByText("Sources and credits"));
  expect(screen.getByRole("link", { name: "Source" }).getAttribute("href")).toBe("https://example.com");
});
