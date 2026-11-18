import { describe, expect, it } from "vitest";
import { visitInput } from "./routers";

describe("manual worker door entries", () => {
  it("accepts an address without latitude or longitude", () => {
    const visit = visitInput.parse({
      address: "1234 5 Street SW",
      outcome: "no_answer",
    });

    expect(visit.address).toBe("1234 5 Street SW");
    expect(visit.outcome).toBe("no_answer");
    expect(visit.latitude).toBeUndefined();
    expect(visit.longitude).toBeUndefined();
  });
});
