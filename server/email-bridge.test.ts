import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { describe, expect, it } from "vitest";

const execFileAsync = promisify(execFile);

async function sleep(ms: number) {
  await new Promise(resolve => setTimeout(resolve, ms));
}

describe("Grinder email bridge", () => {
  it("accepts the configured secret without sending when email fields are absent", async () => {
    const url = process.env.GRINDER_EMAIL_BRIDGE_URL;
    const secret = process.env.GRINDER_EMAIL_BRIDGE_SECRET;
    expect(url).toMatch(/script\.google\.com\/macros\/s\/.*\/exec$/);
    expect(secret).toBeTruthy();

    let payload: { ok?: boolean; error?: string } | undefined;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const { stdout } = await execFileAsync("curl", [
        "-sS",
        "-L",
        url!,
        "-H",
        "Content-Type: application/json",
        "--data",
        JSON.stringify({ secret, ping: true }),
      ]);
      try {
        payload = JSON.parse(stdout) as { ok?: boolean; error?: string };
        break;
      } catch {
        await sleep(500);
      }
    }

    expect(payload).toEqual({ ok: false, error: "Missing email information" });
  }, 30_000);
});
