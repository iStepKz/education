import { jsonError, jsonOk, readJson, sameOrigin } from "@/lib/auth/http";
import { lmsAvailable } from "@/lib/auth/ready";
import { sessionAllowsApp, studentOverview, updateProfile } from "@/lib/auth/service";
import { currentSession } from "@/lib/auth/session";

export async function GET() {
  if (!lmsAvailable()) return jsonError(404, "missing");
  const session = await currentSession();
  if (!sessionAllowsApp(session) || !session) return jsonError(401, "auth");
  const overview = await studentOverview(session);
  return jsonOk({ account: session.account, ...overview });
}

export async function PATCH(request: Request) {
  if (!lmsAvailable()) return jsonError(404, "missing");
  if (!sameOrigin(request)) return jsonError(403, "invalid");
  const session = await currentSession();
  if (!sessionAllowsApp(session) || !session) return jsonError(401, "auth");
  const body = await readJson(request);
  if (body instanceof Response) return body;
  const result = await updateProfile(session, body);
  if ("error" in result && result.error) return jsonError(422, result.error);
  return jsonOk({ ok: true });
}
