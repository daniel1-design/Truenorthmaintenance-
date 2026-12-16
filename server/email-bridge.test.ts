import { afterEach, describe, expect, it, vi } from "vitest";
import { sendThroughGrinderBridge } from "./emailBridge";

afterEach(() => {
  vi.restoreAllMocks();
  delete process.env.RESEND_API_KEY;
});

describe("Grinder email bridge", () => {
  it("returns true when Resend accepts the email", async () => {
    process.env.RESEND_API_KEY = "test-resend-key";
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ id: "email-test-id" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );

    await expect(
      sendThroughGrinderBridge({
        to: "homeowner@example.com",
        subject: "Test subject",
        body: "Test body",
      }),
    ).resolves.toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.resend.com/emails",
      expect.objectContaining({ method: "POST" }),
    );
  });

  it("returns false when Resend rejects the email", async () => {
    process.env.RESEND_API_KEY = "test-resend-key";
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ message: "Rejected in test" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      }),
    );

    await expect(
      sendThroughGrinderBridge({
        to: "homeowner@example.com",
        subject: "Test subject",
        body: "Test body",
      }),
    ).resolves.toBe(false);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
