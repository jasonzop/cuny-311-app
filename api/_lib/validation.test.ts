import { describe, expect, it } from "vitest";
import { createRequestSchema, trackingCodeSchema } from "./validation.js";

const validRequest = {
  campus: "Hunter College",
  mainCategory: "techAccess",
  subCategory: "WiFi / Network",
  anonymous: false,
  reporterName: "Student",
  reporterEmail: "student@example.com",
  location: "Library, third floor",
  description: "The wireless network disconnects every few minutes in the study area.",
  priority: false,
  website: "",
};

describe("createRequestSchema", () => {
  it("accepts a complete named request", () => {
    expect(createRequestSchema.safeParse(validRequest).success).toBe(true);
  });

  it("allows anonymous requests without contact details", () => {
    const result = createRequestSchema.safeParse({
      ...validRequest,
      anonymous: true,
      reporterName: "",
      reporterEmail: "",
    });
    expect(result.success).toBe(true);
  });

  it("requires an email for non-anonymous requests", () => {
    const result = createRequestSchema.safeParse({
      ...validRequest,
      reporterEmail: "",
    });
    expect(result.success).toBe(false);
  });

  it("rejects a subcategory from the wrong category", () => {
    const result = createRequestSchema.safeParse({
      ...validRequest,
      subCategory: "Plumbing",
    });
    expect(result.success).toBe(false);
  });

  it("rejects spam honeypot content", () => {
    const result = createRequestSchema.safeParse({
      ...validRequest,
      website: "https://spam.example",
    });
    expect(result.success).toBe(false);
  });
});

describe("trackingCodeSchema", () => {
  it("normalizes valid codes", () => {
    expect(trackingCodeSchema.parse("c311-0123456789abcdef")).toBe(
      "C311-0123456789ABCDEF",
    );
  });

  it("rejects malformed codes", () => {
    expect(trackingCodeSchema.safeParse("C311-short").success).toBe(false);
  });
});
