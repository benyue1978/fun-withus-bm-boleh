import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SourceCredits } from "../src/components/SourceCredits";

describe("source credits binding", () => {
  it("suppresses credits for missing or different versions", () => {
    const { rerender } = render(<SourceCredits onExit={vi.fn()} />);
    expect(screen.getByRole("status")).toHaveTextContent("unavailable");
    rerender(<SourceCredits binding={{ packId: "bm-boleh-public-candidate-v1", packVersion: "1.3.0", contentChecksum: "wrong" }} onExit={vi.fn()} />);
    expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
  });

  it("shows recorded source and license links for the matching candidate", () => {
    render(<SourceCredits binding={{ packId: "bm-boleh-public-candidate-v1", packVersion: "1.3.0",
      contentChecksum: "2ee1db3dbc13fec38894d739bc4d6cf3756f66917e375e727bfebc5069ded34c" }} onExit={vi.fn()} />);
    expect(screen.getByRole("searchbox", { name: "Search sources" })).toBeVisible();
    fireEvent.change(screen.getByRole("searchbox", { name: "Search sources" }), { target: { value: "TALPCo" } });
    expect(screen.getAllByRole("link", { name: /Source for/ })[0]).toHaveAttribute("rel", "noopener noreferrer");
  });
});
