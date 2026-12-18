import "server-only";

interface EmailPayload {
  to: string;
  subject: string;
  html: string;
}

/**
 * Sends transactional email through Resend when RESEND_API_KEY is set.
 * Fails silently (logged) when email is not configured so that the
 * registration flow never breaks because of email delivery.
 */
export async function sendEmail(payload: EmailPayload): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.info(`[email:not-configured] would send "${payload.subject}" to ${payload.to}`);
    return false;
  }
  try {
    const { Resend } = await import("resend");
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: process.env.EMAIL_FROM ?? "MARATHON-2026 <onboarding@resend.dev>",
      to: payload.to,
      subject: payload.subject,
      html: payload.html,
    });
    if (error) {
      console.error("[email:error]", error);
      return false;
    }
    return true;
  } catch (err) {
    console.error("[email:error]", err);
    return false;
  }
}

export function registrationEmailHtml(params: {
  participantName: string;
  registrationId: string;
  eventName: string;
  status: string;
  receiptUrl: string;
}): string {
  return `
  <div style="font-family:sans-serif;max-width:560px;margin:0 auto;padding:24px">
    <h2 style="color:#182EAB">${params.eventName}</h2>
    <p>Dear ${params.participantName},</p>
    <p>Your registration has been received successfully.</p>
    <table style="border-collapse:collapse;margin:16px 0">
      <tr><td style="padding:4px 12px 4px 0"><strong>Registration ID</strong></td><td>${params.registrationId}</td></tr>
      <tr><td style="padding:4px 12px 4px 0"><strong>Status</strong></td><td>${params.status}</td></tr>
    </table>
    <p><a href="${params.receiptUrl}" style="background:#E31E24;color:#fff;padding:10px 18px;border-radius:6px;text-decoration:none">Download Receipt</a></p>
    <p style="color:#666;font-size:13px">BANKURA MORNING WALKERS GROUP — Run for Fitness. Run for Unity. Run for Bankura.</p>
  </div>`;
}

export function adminAlertEmailHtml(params: {
  registrationId: string;
  participantName: string;
  raceCategory: string;
}): string {
  return `
  <div style="font-family:sans-serif">
    <h3 style="color:#E31E24">New Registration Received</h3>
    <ul>
      <li><strong>Registration ID:</strong> ${params.registrationId}</li>
      <li><strong>Participant:</strong> ${params.participantName}</li>
      <li><strong>Race Category:</strong> ${params.raceCategory}</li>
    </ul>
  </div>`;
}

export function statusChangeEmailHtml(params: {
  participantName: string;
  registrationId: string;
  status: string;
  eventName: string;
}): string {
  const approved = params.status === "approved" || params.status === "payment_completed";
  const color = approved ? "#62C52B" : "#E31E24";
  return `
  <div style="font-family:sans-serif;max-width:560px;margin:0 auto;padding:24px">
    <h2 style="color:${color}">Registration ${params.status.replace(/_/g, " ").toUpperCase()}</h2>
    <p>Dear ${params.participantName},</p>
    <p>Your registration <strong>${params.registrationId}</strong> for ${params.eventName} is now
    <strong style="color:${color}">${params.status.replace(/_/g, " ")}</strong>.</p>
    <p style="color:#666;font-size:13px">BANKURA MORNING WALKERS GROUP</p>
  </div>`;
}
