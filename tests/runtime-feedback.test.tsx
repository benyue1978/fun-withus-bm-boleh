import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { RuntimeFeedback } from "../src/components/RuntimeFeedback";

describe("runtime feedback", () => {
  it("shows guidance and a bound gloss for generic accepted feedback", () => {
    const html = renderToStaticMarkup(<RuntimeFeedback message={{ text: "Pilihan ini sepadan dengan maksud yang diminta.", locale: "ms" }}
      accepted guidance="Try another meaning." example={{ form: "sila", locale: "ms", meaning: "please", meaningLocale: "en" }} />);
    expect(html).toContain("means");
    expect(html).toContain("please");
    expect(html).not.toContain("Pilihan ini");
  });

  it("preserves authored feedback and withholds examples on rejection", () => {
    const html = renderToStaticMarkup(<RuntimeFeedback message={{ text: "Cuba lagi.", locale: "ms" }} accepted={false}
      guidance="Try another meaning." example={{ form: "sila", locale: "ms" }} />);
    expect(html).toContain("Cuba lagi.");
    expect(html).not.toContain("sila");
  });

  it("replaces generic rejection and matching feedback with task guidance", () => {
    for (const text of ["Cuba semak maksud dan susunan pilihan sekali lagi.", "Semak semula maksud kedua-dua ungkapan."]) {
      const html = renderToStaticMarkup(<RuntimeFeedback message={{ text, locale: "ms" }} accepted={false} guidance="Compare the meanings." />);
      expect(html).toContain("Compare the meanings.");
      expect(html).not.toContain(text);
    }
  });
});
