import { registrationAvailable } from "@/lib/auth/ready";
import { jsonError, jsonOk, readJson, sameOrigin } from "@/lib/auth/http";
import { registerStudent } from "@/lib/auth/service";

export async function POST(request: Request) {
  if (!registrationAvailable()) return jsonError(404, "missing");
  if (!sameOrigin(request)) return jsonError(403, "invalid");
  const body = await readJson(request);
  if (body instanceof Response) return body;
  const origin = new URL(request.url).origin;
  const result = await registerStudent(body, origin);
  if ("error" in result && result.error) return jsonError(result.error === "exists" ? 409 : 422, result.error);
  return jsonOk({ ok: true, mail: result.mail });
}
