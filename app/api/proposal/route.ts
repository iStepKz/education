import { createHmac, randomBytes } from "node:crypto";
import { validateProposal } from "@/lib/proposal/validation";

const maxBytes = 12 * 1024;
const headers = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };

function error(status: number, code = "invalid") {
  return Response.json({ error: code }, { status, headers });
}

// Per-instance, short-lived counters only. Never retain request bodies, IPs or phone numbers.
const key = randomBytes(32);
const counters = new Map<string, { expires: number; count: number }>();
let nextCleanup = 0;

function limited(value: string, limit: number, seconds: number) {
  const now = Date.now();
  if (now >= nextCleanup) {
    for (const [hash, entry] of counters) {
      if (entry.expires <= now) counters.delete(hash);
    }
    nextCleanup = now + 30_000;
  }
  const id = createHmac("sha256", key).update(value).digest("hex");
  const current = counters.get(id);
  if (current && current.expires > now) {
    current.count++;
    return current.count > limit;
  }
  if (!current && counters.size >= 4096) return true;
  counters.set(id, { count: 1, expires: now + seconds * 1000 });
  return false;
}

async function readBody(request: Request) {
  if (Number(request.headers.get("content-length")) > maxBytes) return error(413);
  const reader = request.body?.getReader();
  if (!reader) return error(400);
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0;
  let body = "";
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel();
        return error(413);
      }
      body += decoder.decode(value, { stream: true });
    }
    return JSON.parse(body + decoder.decode()) as unknown;
  } catch {
    return error(400);
  } finally {
    reader.releaseLock();
  }
}

export async function POST(request: Request) {
  const url = new URL(request.url);
  const origin = `${url.protocol}//${request.headers.get("host") ?? url.host}`;
  const site = request.headers.get("sec-fetch-site");
  if (request.headers.get("origin") !== origin || (site && site !== "same-origin")) {
    return error(403);
  }
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return error(415);
  }

  // Only trust forwarding headers set by the hosting platform.
  const ip = process.env.VERCEL === "1" && request.headers.get("x-real-ip");
  if (limited(`source:${ip || "shared"}`, ip ? 12 : 120, 60)) return error(429, "rate");

  const input = await readBody(request);
  if (input instanceof Response) return input;
  const proposal = validateProposal(input);
  if (typeof proposal === "string") return error(422, proposal);

  const phone = proposal.phone.replace(/\D/g, "");
  if (limited(`phone:${phone}`, 6, 60)) return error(429, "rate");
  const fingerprint = JSON.stringify({ ...proposal, phone, locale: undefined }).toLowerCase();
  if (limited(`draft:${fingerprint}`, 1, 30)) return error(409, "duplicate");

  // Validation is not delivery: the visitor must still send the draft in WhatsApp.
  return Response.json({ status: "validated", validatedAt: new Date().toISOString() }, { headers });
}
