import { jsonError, jsonOk, readJson, sameOrigin } from "@/lib/auth/http";
import { lmsAvailable } from "@/lib/auth/ready";
import { requestPasswordReset } from "@/lib/auth/service";

export async function POST(request: Request) {
  if (!lmsAvailable()) return jsonError(404, "missing");
  if (!sameOrigin(request)) return jsonError(403, "invalid");
  const body = await readJson(request);
  if (body instanceof Response) return body;
  const email = body && typeof body === "object" ? (body as { email?: unknown }).email : null;
  await requestPasswordReset(email, new URL(request.url).origin);
  return jsonOk({ ok: true });
}
