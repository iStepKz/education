import { jsonError, jsonOk } from "@/lib/auth/http";
import { lmsAvailable } from "@/lib/auth/ready";
import { adminSecurity } from "@/lib/auth/service";
import { currentSession } from "@/lib/auth/session";

export async function GET() {
  if (!lmsAvailable()) return jsonError(404, "missing");
  const session = await currentSession();
  if (!session) return jsonError(401, "auth");
  const rows = await adminSecurity(session);
  if (!rows) return jsonError(403, "forbidden");
  return jsonOk({ rows });
}
