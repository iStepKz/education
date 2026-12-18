import { cookies } from "next/headers";
import { jsonError, jsonOk, readJson, sameOrigin } from "@/lib/auth/http";
import { lmsAvailable } from "@/lib/auth/ready";
import { listSessions, revokeSession, sessionAllowsApp } from "@/lib/auth/service";
import { currentSession, sessionCookie } from "@/lib/auth/session";

export async function GET() {
  if (!lmsAvailable()) return jsonError(404, "missing");
  const session = await currentSession();
  if (!sessionAllowsApp(session) || !session) return jsonError(401, "auth");
  return jsonOk({ sessions: await listSessions(session) });
}

export async function DELETE(request: Request) {
  if (!lmsAvailable()) return jsonError(404, "missing");
  if (!sameOrigin(request)) return jsonError(403, "invalid");
  const session = await currentSession();
  if (!sessionAllowsApp(session) || !session) return jsonError(401, "auth");
  const body = await readJson(request);
  if (body instanceof Response) return body;
  const sessionId = body && typeof body === "object" ? (body as { sessionId?: unknown }).sessionId : null;
  const result = await revokeSession(session, sessionId);
  if ("error" in result && result.error) return jsonError(404, result.error);
  if (result.current) (await cookies()).delete(sessionCookie);
  return jsonOk({ ok: true });
}
