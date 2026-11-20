type BridgeResponse = { ok?: boolean; error?: string };

type BridgeMessage = {
  to: string;
  subject: string;
  body: string;
};

export async function sendThroughGrinderBridge(message: BridgeMessage): Promise<boolean> {
  const url = process.env.GRINDER_EMAIL_BRIDGE_URL;
  const secret = process.env.GRINDER_EMAIL_BRIDGE_SECRET;
  if (!url || !secret) return false;

  const body = JSON.stringify({ secret, ...message });
  const firstResponse = await fetch(url, {
    method: "POST",
    redirect: "manual",
    headers: { "content-type": "application/json" },
    body,
  });

  const redirectUrl = firstResponse.headers.get("location");
  if (!redirectUrl || ![301, 302, 303, 307, 308].includes(firstResponse.status)) {
    return false;
  }

  const response = await fetch(redirectUrl, {
    method: "GET",
  });
  if (!response.ok) return false;
  const payload = (await response.json()) as BridgeResponse;
  return payload.ok === true;
}
