import { describe, expect, it } from "vitest";
import { grinderHouseInput } from "./routers";

describe("Grinder workflow", () => {
  it("accepts a complete enrolled-house record", () => {
    const result = grinderHouseInput.safeParse({
      name: "Sam Example",
      address: "1234 5 Street NW",
      postalCode: "T2N 1A1",
      email: "sam@example.com",
      phone: "587-555-0100",
      preferredContact: "text",
      servicePlan: "per_snowfall",
      snowAreas: ["driveway", "sidewalk"],
      notes: "Use side gate.",
    });
    expect(result.success).toBe(true);
  });

  it("rejects an enrolled house without contact details or snow areas", () => {
    const result = grinderHouseInput.safeParse({
      name: "Sam Example",
      address: "1234 5 Street NW",
      postalCode: "T2N 1A1",
      email: "not-an-email",
      phone: "",
      preferredContact: "phone",
      servicePlan: "monthly",
      snowAreas: [],
    });
    expect(result.success).toBe(false);
  });
});
