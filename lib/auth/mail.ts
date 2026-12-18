import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";

export type MailMessage = {
  to: string;
  subject: string;
  url: string;
};

export async function deliverMail(message: MailMessage) {
  if (process.env.NODE_ENV === "production" || process.env.AUTH_DEV_OUTBOX !== "true") {
    return { delivered: false as const, reason: "mail_unconfigured" as const };
  }
  const dir = path.join(process.cwd(), ".data");
  await mkdir(dir, { recursive: true });
  await appendFile(
    path.join(dir, "mail-outbox.jsonl"),
    `${JSON.stringify({ ...message, createdAt: new Date().toISOString() })}\n`,
    "utf8",
  );
  return { delivered: true as const, reason: "dev_outbox" as const };
}
