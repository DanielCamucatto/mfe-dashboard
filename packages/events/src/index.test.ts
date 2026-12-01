import { beforeEach, describe, expect, it, vi } from "vitest";
import { clearHistory, emit, on, replay, type Campaign } from "./index";

const campaign: Campaign = { id: "x", name: "Test", channel: "sms", audience: 10, createdAt: "2026-12-01" };

describe("@mfe/events", () => {
  beforeEach(() => clearHistory());

  it("delivers typed events and unsubscribes", () => {
    const handler = vi.fn();
    const off = on("campaign:created", handler);
    emit("campaign:created", campaign);
    off();
    emit("campaign:created", campaign);
    expect(handler).toHaveBeenCalledTimes(1);
    expect(handler).toHaveBeenCalledWith(campaign);
  });

  it("does not mix event types", () => {
    const handler = vi.fn();
    on("campaign:deleted", handler);
    emit("campaign:created", campaign);
    expect(handler).not.toHaveBeenCalled();
  });

  it("replays past events for late subscribers", () => {
    emit("campaign:created", campaign);
    emit("campaign:deleted", { id: "x" });
    expect(replay("campaign:created")).toEqual([campaign]);
    expect(replay("campaign:deleted")).toEqual([{ id: "x" }]);
  });
});
