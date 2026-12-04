import { describe, expect, it } from "vitest";
import { formatStatus } from "./api";

describe("formatStatus", () => {
  it("formats API status values for people", () => {
    expect(formatStatus("IN_PROGRESS")).toBe("In Progress");
    expect(formatStatus("RESOLVED")).toBe("Resolved");
  });
});
