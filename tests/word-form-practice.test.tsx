import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import MorphologyPractice from "../src/components/MorphologyPractice";
import data from "../content/morphology-practice.v1.json";
import descriptors from "../artifacts/PACK-04/candidate/wordChallenges.json";
import { validateMorphologyPractice } from "../scripts/validate-morphology-practice.mjs";

afterEach(cleanup);
describe("supplemental morphology practice", () => {
  it("binds two examples to every designated edition and rejects stale or malformed records", () => {
    expect(validateMorphologyPractice(data, descriptors)).toBe(true);
    expect(data.lessons).toHaveLength(15);
    expect(data.lessons.every(l => l.examples.length >= 2)).toBe(true);
    expect(() => validateMorphologyPractice({ ...data, packChecksum: "0".repeat(64) }, descriptors)).toThrow();
    const broken = structuredClone(data);
    broken.lessons[0].examples[0].base = "";
    expect(() => validateMorphologyPractice(broken, descriptors)).toThrow();
    const missingContext = structuredClone(data);
    const repeated = missingContext.lessons.find(l => l.kind === "reduplication")!;
    repeated.examples[0].context = "";
    expect(() => validateMorphologyPractice(missingContext, descriptors)).toThrow();
    repeated.examples[0].context = "A sentence without the form.";
    expect(() => validateMorphologyPractice(missingContext, descriptors)).toThrow();
  });
  it("does not open a mismatched edition, kind or pack", () => {
    const { container, rerender } = render(<MorphologyPractice locale="ms-MY" kind="root-affix" editionId="l05" checksum="wrong" />);
    expect(container).toBeEmptyDOMElement();
    rerender(<MorphologyPractice locale="ms-MY" kind="reduplication" editionId="l05" checksum={data.packChecksum} />);
    expect(container).toBeEmptyDOMElement();
  });
  it("checks the root and affix separately and advances after correction", () => {
    render(<MorphologyPractice locale="ms-MY" kind="root-affix" editionId="l05" checksum={data.packChecksum} />);
    fireEvent.click(screen.getByText("Extra practice with word roots and affixes"));
    fireEvent.click(screen.getByLabelText("ulang"));
    fireEvent.click(screen.getByLabelText("meN-…-i"));
    fireEvent.click(screen.getByText("Check practice"));
    expect(screen.getByRole("status")).toHaveTextContent("Try");
    fireEvent.click(screen.getByLabelText("faham"));
    fireEvent.click(screen.getByText("Check practice"));
    expect(screen.getByRole("status")).toHaveTextContent("That fits");
    fireEvent.click(screen.getByText("Next example"));
    expect(screen.getByText("mengulang")).toBeInTheDocument();
  });
  it("checks the repeated base and contextual meaning", () => {
    render(<MorphologyPractice locale="ms-MY" kind="reduplication" editionId="l06" checksum={data.packChecksum} />);
    fireEvent.click(screen.getByText("Extra practice with repeated words"));
    expect(screen.getByText("Buku-buku itu disusun di atas rak.")).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText("buku"));
    fireEvent.click(screen.getByLabelText("one book only"));
    fireEvent.click(screen.getByText("Check practice"));
    expect(screen.getByRole("status")).toHaveTextContent("Try");
    fireEvent.click(screen.getByLabelText("books in a group"));
    fireEvent.click(screen.getByText("Check practice"));
    expect(screen.getByRole("status")).toHaveTextContent("That fits");
    fireEvent.click(screen.getByText("Next example"));
    expect(screen.getByText("pen-pen")).toBeInTheDocument();
  });
});
