import { describe, expect, it } from "vitest";

describe("Resend credentials", () => {
  it("can authenticate without sending an email", async () => {
    const apiKey = process.env.RESEND_API_KEY;
    expect(apiKey).toBeTruthy();
    const response = await fetch("https://api.resend.com/domains", {
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    expect(response.status).toBe(200);
    const payload = (await response.json()) as { data?: unknown };
    expect(payload).toHaveProperty("data");
  }, 30_000);
});
