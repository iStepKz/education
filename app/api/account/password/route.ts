import { jsonError, jsonOk, readJson, sameOrigin } from "@/lib/auth/http";
import { lmsAvailable } from "@/lib/auth/ready";
import { changePassword, sessionAllowsApp } from "@/lib/auth/service";
import { currentSession } from "@/lib/auth/session";

export async function POST(request: Request) {
  if (!lmsAvailable()) return jsonError(404, "missing");
  if (!sameOrigin(request)) return jsonError(403, "invalid");
  const session = await currentSession();
  if (!sessionAllowsApp(session) || !session) return jsonError(401, "auth");
  const body = await readJson(request);
  if (body instanceof Response) return body;
  const data = body && typeof body === "object" ? body as Record<string, unknown> : {};
  const result = await changePassword(session, data.current, data.password, data.confirm);
  if ("error" in result && result.error) return jsonError(422, result.error);
  return jsonOk({ ok: true });
}
