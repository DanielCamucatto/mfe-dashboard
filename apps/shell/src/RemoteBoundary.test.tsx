import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RemoteBoundary } from "./RemoteBoundary";

describe("RemoteBoundary", () => {
  afterEach(() => { cleanup(); vi.restoreAllMocks(); });

  it("shows a skeleton, then the remote", async () => {
    render(<RemoteBoundary name="campaigns" load={async () => ({ default: () => <p>remote ok</p> })} />);
    expect(screen.getByText("Carregando campaigns…")).toBeTruthy();
    expect(await screen.findByText("remote ok")).toBeTruthy();
  });

  it("shows a fallback when the remote fails and really retries", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    let up = false;
    const load = vi.fn(async () => {
      if (!up) throw new Error("Failed to fetch mf-manifest.json");
      return { default: () => <p>remote ok</p> };
    });

    render(<RemoteBoundary name="analytics" load={load} />);
    expect(await screen.findByTestId("fallback-analytics")).toBeTruthy();

    up = true; // the remote is back
    await act(async () => fireEvent.click(screen.getByText("Tentar de novo")));
    expect(await screen.findByText("remote ok")).toBeTruthy();
    expect(load).toHaveBeenCalledTimes(2);
  });

  it("switches content when reused for a different remote", async () => {
    const a = async () => ({ default: () => <p>remote A</p> });
    const b = async () => ({ default: () => <p>remote B</p> });
    const { rerender } = render(<RemoteBoundary name="a" load={a} />);
    expect(await screen.findByText("remote A")).toBeTruthy();
    rerender(<RemoteBoundary name="b" load={b} />);
    expect(await screen.findByText("remote B")).toBeTruthy();
  });
});
