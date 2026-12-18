import { cookies } from "next/headers";
import { readSession, type LiveSession } from "./service";

export const sessionCookie = "istep_session";

export function sessionCookieOptions(expiresAt: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    expires: new Date(expiresAt),
  };
}

export async function currentSession(): Promise<LiveSession | null> {
  const token = (await cookies()).get(sessionCookie)?.value;
  return readSession(token);
}
