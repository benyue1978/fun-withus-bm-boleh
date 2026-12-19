import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { RuntimeFeedback } from "../src/components/RuntimeFeedback";
import { LessonHint } from "../src/components/LessonHint";

const binding = { schemaVersion: "1.3.0" as const, packId: "bm-boleh-public-candidate-v1", packVersion: "1.3.4",
  checksum: "c698520b69344b3d563dab89aae09e8dedd401f78ab15467990b278785c0bc88" };

describe("runtime feedback", () => {
  it("shows guidance and a bound gloss for generic accepted feedback", () => {
    const html = renderToStaticMarkup(<RuntimeFeedback binding={binding} message={{ text: "Pilihan ini sepadan dengan maksud yang diminta.", locale: "ms" }}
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
      const html = renderToStaticMarkup(<RuntimeFeedback binding={binding} message={{ text, locale: "ms" }} accepted={false} guidance="Compare the meanings." />);
      expect(html).toContain("Compare the meanings.");
      expect(html).not.toContain(text);
    }
  });

  it("renders instructional guidance in English with a separately tagged learning example", () => {
    const html = renderToStaticMarkup(<LessonHint binding={binding} message={{ text: "Ayat bermula dengan perkataan Saya.", locale: "ms-MY" }} />);
    expect(html).toContain('lang="en"');
    expect(html).toContain('lang="ms-MY">Saya');
    expect(html).not.toContain("Ayat bermula");
  });
});
