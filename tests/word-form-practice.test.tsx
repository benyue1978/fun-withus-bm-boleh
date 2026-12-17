import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { WordFormPractice, wordPractice } from "../src/components/WordFormPractice";

afterEach(cleanup);
describe("word form observation", () => {
  it("uses exact surface boundaries and only exact repetitions", () => {
    expect(wordPractice("root-affix", "mengulang")).toEqual({ type: "prefix", parts: ["meng", "ulang"] });
    expect(wordPractice("root-affix", "tidak memahami").type).toBe("whole");
    expect(wordPractice("reduplication", "buku-buku")).toEqual({ type: "repeat", parts: ["buku", "buku"] });
    expect(wordPractice("reduplication", "buku-buka").type).toBe("whole");
    expect(wordPractice("root-affix", "buku-buku").type).toBe("whole");
  });
  it("allows retry after an incorrect observation", () => {
    render(<WordFormPractice kind="reduplication" form="buku-buku" />);
    fireEvent.click(screen.getByText("Optional reduplication practice"));
    fireEvent.click(screen.getByLabelText("buku-buku"));
    fireEvent.click(screen.getByText("Check observation"));
    expect(screen.getByRole("status")).toHaveTextContent("try another");
    fireEvent.click(screen.getByLabelText("buku", { exact: true }));
    fireEvent.click(screen.getByText("Check observation"));
    expect(screen.getByRole("status")).toHaveTextContent("both sides");
  });
  it("explains whole-expression observations", () => {
    render(<WordFormPractice kind="root-affix" form="tidak memahami" />);
    fireEvent.click(screen.getByLabelText("More than one word"));
    fireEvent.click(screen.getByText("Check observation"));
    expect(screen.getByRole("status")).toHaveTextContent("spacing");
  });
});
