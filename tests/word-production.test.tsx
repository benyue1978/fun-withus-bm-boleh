import { readFileSync } from "node:fs";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { WordProductionPractice } from "../src/components/WordProductionPractice";
import type { MorphologyLesson } from "../src/domain/morphology-practice";
import { matchesWordForm } from "../src/domain/word-production";

const data = JSON.parse(readFileSync("content/morphology-practice.v1.json", "utf8")) as { lessons: MorphologyLesson[] };
const lessons = data.lessons;

afterEach(cleanup);

describe("productive word formation", () => {
  it("checks all 30 authored models without treating different forms as matches", () => {
    expect(lessons).toHaveLength(15);
    for (const lesson of lessons) {
      expect(lesson.examples).toHaveLength(2);
      for (const example of lesson.examples) {
        expect(matchesWordForm("  " + example.form.toUpperCase() + "  ", example.form)).toBe(true);
        expect(matchesWordForm(example.form + "x", example.form)).toBe(false);
        expect(matchesWordForm("", example.form)).toBe(false);
      }
    }
    expect(matchesWordForm("buku–buku", "buku-buku")).toBe(true);
    expect(matchesWordForm("buku buku", "buku-buku")).toBe(false);
  });

  it("offers comparison, retry, model reveal and completion without saving replies", () => {
    const lesson = lessons[0];
    render(<WordProductionPractice locale="ms-MY" lesson={{ ...lesson, examples: lesson.examples.map(example => ({ ...example, references: [] })) }} />);
    const summary = screen.getByText("Build the word");
    fireEvent.click(summary);
    const input = screen.getByLabelText("Your word");
    fireEvent.change(input, { target: { value: "wrong" } });
    fireEvent.click(screen.getByText("Check word"));
    expect(screen.getByRole("status")).toHaveTextContent("Compare the prefix and suffix");
    fireEvent.click(screen.getByText("Try again"));
    expect(screen.getByLabelText("Your word")).toHaveFocus();
    fireEvent.change(screen.getByLabelText("Your word"), { target: { value: lesson.examples[0].form } });
    fireEvent.click(screen.getByText("Check word"));
    expect(screen.getByRole("status")).toHaveTextContent("matches the model");
    fireEvent.click(screen.getByText("Next word"));
    expect(screen.getByText("Word 2 of 2")).toHaveFocus();
    fireEvent.click(screen.getByText("Show model"));
    fireEvent.click(screen.getByText("Finish word building"));
    expect(screen.getByText("Word building complete")).toHaveFocus();
    expect(localStorage.length).toBe(0);
  });
  it("distinguishes an unchanged root and a missing reduplication hyphen", () => {
    for (const [lesson, reply, feedback] of [
      [lessons[0], lessons[0].examples[0].base, "Apply the affix pattern"],
      [lessons[1], "bukubuku", "Check the hyphen"],
    ] as const) {
      const view = render(<WordProductionPractice locale="ms-MY" lesson={{ ...lesson, examples: lesson.examples.map(example => ({ ...example, references: [] })) }} />);
      fireEvent.click(screen.getByText("Build the word"));
      fireEvent.change(screen.getByLabelText("Your word"), { target: { value: reply } });
      fireEvent.click(screen.getByText("Check word"));
      expect(screen.getByRole("status")).toHaveTextContent(feedback);
      view.unmount();
    }
  });

});
