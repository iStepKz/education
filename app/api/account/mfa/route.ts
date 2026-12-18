import { jsonError, jsonOk, readJson, sameOrigin } from "@/lib/auth/http";
import { lmsAvailable } from "@/lib/auth/ready";
import { beginMfaSetup, finishMfaSetup } from "@/lib/auth/service";
import { currentSession } from "@/lib/auth/session";
import { requiresMfa } from "@/lib/lms/access";

export async function POST(request: Request) {
  if (!lmsAvailable()) return jsonError(404, "missing");
  if (!sameOrigin(request)) return jsonError(403, "invalid");
  const session = await currentSession();
  if (!session || !requiresMfa(session.role)) return jsonError(401, "auth");
  const body = await readJson(request);
  if (body instanceof Response) return body;
  const data = body && typeof body === "object" ? body as Record<string, unknown> : {};
  if (data.action === "start") {
    const result = await beginMfaSetup(session);
    if ("error" in result && result.error) return jsonError(422, result.error);
    return jsonOk(result);
  }
  const result = await finishMfaSetup(session, data.code);
  if ("error" in result && result.error) return jsonError(422, result.error);
  return jsonOk(result);
}
