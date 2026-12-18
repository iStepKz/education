import { jsonError, jsonOk, readJson, sameOrigin } from "@/lib/auth/http";
import { lmsAvailable } from "@/lib/auth/ready";
import { adminUsers, changeRole, setDisabled } from "@/lib/auth/service";
import { currentSession } from "@/lib/auth/session";

export async function GET() {
  if (!lmsAvailable()) return jsonError(404, "missing");
  const session = await currentSession();
  if (!session) return jsonError(401, "auth");
  const users = await adminUsers(session);
  if (!users) return jsonError(403, "forbidden");
  return jsonOk({ users });
}

export async function POST(request: Request) {
  if (!lmsAvailable()) return jsonError(404, "missing");
  if (!sameOrigin(request)) return jsonError(403, "invalid");
  const session = await currentSession();
  if (!session) return jsonError(401, "auth");
  const body = await readJson(request);
  if (body instanceof Response) return body;
  const data = body && typeof body === "object" ? body as Record<string, unknown> : {};
  const result = data.action === "disable" || data.action === "enable"
    ? await setDisabled(session, { ...data, disabled: data.action === "disable" })
    : await changeRole(session, data);
  if ("error" in result) {
    const status = result.error === "forbidden" ? 403 : result.error === "reauth" ? 401 : 422;
    return jsonError(status, result.error ?? "invalid");
  }
  return jsonOk({ ok: true });
}
