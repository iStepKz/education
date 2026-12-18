import { cookies } from "next/headers";
import { jsonError, jsonOk, sameOrigin } from "@/lib/auth/http";
import { lmsAvailable } from "@/lib/auth/ready";
import { logout } from "@/lib/auth/service";
import { currentSession, sessionCookie } from "@/lib/auth/session";

export async function POST(request: Request) {
  if (!lmsAvailable()) return jsonError(404, "missing");
  if (!sameOrigin(request)) return jsonError(403, "invalid");
  const session = await currentSession();
  await logout(session);
  (await cookies()).delete(sessionCookie);
  return jsonOk({ ok: true });
}
