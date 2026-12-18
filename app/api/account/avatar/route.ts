import { jsonError, jsonOk, sameOrigin } from "@/lib/auth/http";
import { lmsAvailable } from "@/lib/auth/ready";
import { readAvatar, saveAvatar, sessionAllowsApp } from "@/lib/auth/service";
import { currentSession } from "@/lib/auth/session";

function sniff(bytes: Buffer) {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return "image/png";
  if (bytes.length >= 12 && bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP") return "image/webp";
  return null;
}

export async function GET() {
  if (!lmsAvailable()) return jsonError(404, "missing");
  const session = await currentSession();
  if (!session) return jsonError(401, "auth");
  const avatar = await readAvatar(session.userId);
  if (!avatar) return jsonError(404, "missing");
  const bytes = Buffer.from(avatar.bytes);
  return new Response(bytes, {
    headers: {
      "Content-Type": avatar.mime,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export async function POST(request: Request) {
  if (!lmsAvailable()) return jsonError(404, "missing");
  if (!sameOrigin(request)) return jsonError(403, "invalid");
  const session = await currentSession();
  if (!sessionAllowsApp(session) || !session) return jsonError(401, "auth");
  const length = Number(request.headers.get("content-length"));
  if (length > 600_000) return jsonError(413, "invalid");
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File) || file.size > 524288) return jsonError(422, "invalid");
  const bytes = Buffer.from(await file.arrayBuffer());
  const mime = sniff(bytes);
  if (!mime) return jsonError(422, "invalid");
  const result = await saveAvatar(session, mime, bytes);
  if ("error" in result && result.error) return jsonError(422, result.error);
  return jsonOk({ ok: true });
}
