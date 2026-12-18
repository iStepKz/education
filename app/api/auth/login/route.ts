import { cookies } from "next/headers";
import { clientIp, jsonError, jsonOk, readJson, sameOrigin } from "@/lib/auth/http";
import { lmsAvailable } from "@/lib/auth/ready";
import { login } from "@/lib/auth/service";
import { sessionCookie, sessionCookieOptions } from "@/lib/auth/session";

export async function POST(request: Request) {
  if (!lmsAvailable()) return jsonError(404, "missing");
  if (!sameOrigin(request)) return jsonError(403, "invalid");
  const body = await readJson(request);
  if (body instanceof Response) return body;
  const result = await login(body, clientIp(request), request.headers.get("user-agent") ?? "");
  if ("error" in result) {
    const status = result.error === "locked" ? 429 : result.error === "unverified" ? 403 : 401;
    return jsonError(status, result.error ?? "invalid");
  }
  (await cookies()).set(sessionCookie, result.token, sessionCookieOptions(result.expiresAt));
  return jsonOk({ ok: true, mfa: result.mfa });
}
