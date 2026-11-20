type ResendResponse = { id?: string; message?: string };

type BridgeMessage = {
  to: string;
  subject: string;
  body: string;
};

/** Sends transactional email through Resend using the verified True North domain. */
export async function sendThroughGrinderBridge(message: BridgeMessage): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return false;

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: "True North Home Maintenance Services <info@truenorthmaintenance.ca>",
      to: [message.to],
      subject: message.subject,
      text: message.body,
    }),
  });

  if (!response.ok) {
    const detail = (await response.json().catch(() => ({}))) as ResendResponse;
    console.warn("[Grinder] Resend email failed:", response.status, detail.message || "unknown error");
    return false;
  }

  const payload = (await response.json()) as ResendResponse;
  return Boolean(payload.id);
}
