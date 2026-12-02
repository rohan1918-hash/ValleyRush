import "server-only";

export interface EmailSendResult {
  delivered: boolean;
  provider: "resend" | "none";
}

export function hasTransactionalEmailConfig(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim());
}

/**
 * Sends transactional email via Resend when RESEND_API_KEY and EMAIL_FROM are configured.
 * Returns { delivered: false } in local/unconfigured environments without throwing.
 */
export async function sendTransactionalEmail(input: {
  to: string;
  subject: string;
  html: string;
  text: string;
}): Promise<EmailSendResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim() || "Valley Rush <no-reply@valleyrush.shop>";

  if (!apiKey) {
    return { delivered: false, provider: "none" };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [input.to],
        subject: input.subject,
        html: input.html,
        text: input.text,
      }),
      signal: AbortSignal.timeout(8_000),
    });

    if (!res.ok) {
      console.error(`Email delivery failed with HTTP ${res.status}.`);
    }

    return { delivered: res.ok, provider: "resend" };
  } catch (err) {
    console.error("Email delivery failed:", err);
    return { delivered: false, provider: "resend" };
  }
}
