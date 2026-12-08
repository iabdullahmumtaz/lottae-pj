import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import type { NextResponse } from "next/server";
import type { Role } from "@prisma/client";

export type SessionPayload = {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar: string;
};

const COOKIE = "lottae_session";

function secretKey() {
  const secret = process.env.AUTH_SECRET || "lottae-demo-dev-secret-change-me";
  return new TextEncoder().encode(secret);
}

function cookieOptions() {
  // Secure cookies only work over HTTPS. AWS IP demos use HTTP.
  // Set AUTH_COOKIE_SECURE=true on Vercel/HTTPS hosts.
  const secure = process.env.AUTH_COOKIE_SECURE === "true";
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure,
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  };
}

export async function createSessionToken(payload: SessionPayload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secretKey());
}

export async function verifySessionToken(token: string) {
  const { payload } = await jwtVerify(token, secretKey());
  return payload as unknown as SessionPayload;
}

/** Prefer attaching cookies on the response in Route Handlers. */
export function applySessionCookie(response: NextResponse, token: string) {
  response.cookies.set(COOKIE, token, cookieOptions());
  return response;
}

export function clearSessionCookieOnResponse(response: NextResponse) {
  response.cookies.set(COOKIE, "", {
    ...cookieOptions(),
    maxAge: 0,
  });
  return response;
}

export async function setSessionCookie(token: string) {
  const jar = await cookies();
  jar.set(COOKIE, token, cookieOptions());
}

export async function clearSessionCookie() {
  const jar = await cookies();
  jar.delete(COOKIE);
}

export async function getSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;
  try {
    return await verifySessionToken(token);
  } catch {
    return null;
  }
}

export { COOKIE };
