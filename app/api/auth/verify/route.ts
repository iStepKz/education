import { jsonError, jsonOk, readJson, sameOrigin } from "@/lib/auth/http";
import { lmsAvailable } from "@/lib/auth/ready";
import { verifyEmail } from "@/lib/auth/service";

export async function POST(request: Request) {
  if (!lmsAvailable()) return jsonError(404, "missing");
  if (!sameOrigin(request)) return jsonError(403, "invalid");
  const body = await readJson(request);
  if (body instanceof Response) return body;
  const token = body && typeof body === "object" ? (body as { token?: unknown }).token : null;
  const result = await verifyEmail(token);
  if ("error" in result && result.error) return jsonError(422, result.error);
  return jsonOk({ ok: true });
}
