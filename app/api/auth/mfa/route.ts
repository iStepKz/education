import { jsonError, jsonOk, readJson, sameOrigin } from "@/lib/auth/http";
import { lmsAvailable } from "@/lib/auth/ready";
import { confirmMfa } from "@/lib/auth/service";
import { currentSession } from "@/lib/auth/session";

export async function POST(request: Request) {
  if (!lmsAvailable()) return jsonError(404, "missing");
  if (!sameOrigin(request)) return jsonError(403, "invalid");
  const session = await currentSession();
  if (!session) return jsonError(401, "auth");
  const body = await readJson(request);
  if (body instanceof Response) return body;
  const code = body && typeof body === "object" ? (body as { code?: unknown }).code : null;
  const result = await confirmMfa(session, code);
  if ("error" in result && result.error) return jsonError(422, result.error);
  return jsonOk({ ok: true });
}
