import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const headers = new Headers(request.headers);
  const lang = request.nextUrl.searchParams.get("lang");
  const locale = lang === "kk" ? "kz" : lang;
  headers.delete("x-istep-locale");
  if (locale === "ru" || locale === "kz" || locale === "en") {
    headers.set("x-istep-locale", locale);
  }
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const dev = process.env.NODE_ENV === "development";
  const policy = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' blob: data:",
    "connect-src 'self'",
    "font-src 'self'",
    "base-uri 'none'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
  ].join("; ");
  headers.set("Content-Security-Policy", policy);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set("Content-Security-Policy", policy);
  return response;
}

export const config = {
  matcher: ["/", "/courses/:path*", "/ai-vibe-coding-astana", "/login", "/login/:path*", "/register", "/forgot-password", "/reset-password", "/verify-email", "/dashboard", "/dashboard/:path*", "/admin", "/admin/:path*"],
};
