import sg from "@sendgrid/mail";
if (!process.env.SENDGRID_API_KEY) {
  console.warn("SENDGRID_API_KEY not set. Emails will be skipped.");
}
export async function sendWeeklyEmail(to: string[], subject: string, html: string) {
  if (!to?.length || !process.env.SENDGRID_API_KEY || !process.env.FROM_EMAIL) return;
  sg.setApiKey(process.env.SENDGRID_API_KEY!);
  await sg.send({
    to,
    from: process.env.FROM_EMAIL!,
    subject,
    html,
  });
}
