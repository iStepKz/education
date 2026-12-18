const maxBytes = 16 * 1024;
const headers = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };

export function jsonError(status: number, code: string) {
  return Response.json({ error: code }, { status, headers });
}

export function jsonOk(body: unknown, status = 200) {
  return Response.json(body, { status, headers });
}

export function sameOrigin(request: Request) {
  const url = new URL(request.url);
  const origin = `${url.protocol}//${request.headers.get("host") ?? url.host}`;
  const site = request.headers.get("sec-fetch-site");
  return request.headers.get("origin") === origin && (!site || site === "same-origin");
}

export function clientIp(request: Request) {
  if (process.env.VERCEL === "1") return request.headers.get("x-real-ip") || "shared";
  return "local";
}

export async function readJson(request: Request) {
  if (Number(request.headers.get("content-length")) > maxBytes) return jsonError(413, "invalid");
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return jsonError(415, "invalid");
  }
  const reader = request.body?.getReader();
  if (!reader) return jsonError(400, "invalid");
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0;
  let body = "";
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel();
        return jsonError(413, "invalid");
      }
      body += decoder.decode(value, { stream: true });
    }
    return JSON.parse(body + decoder.decode()) as unknown;
  } catch {
    return jsonError(400, "invalid");
  } finally {
    reader.releaseLock();
  }
}
