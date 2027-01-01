import { createHmac, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";

const COOKIE_NAME = "kinoplus_admin_session";
const SESSION_DURATION = 12 * 60 * 60;

function getSecret(): string {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("ADMIN_SESSION_SECRET must be at least 32 characters.");
  }
  return secret;
}

function sign(payload: string): string {
  return createHmac("sha256", getSecret()).update(payload).digest("hex");
}

export function createAdminSession(): string {
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_DURATION;
  const payload = String(expiresAt);
  return `${payload}.${sign(payload)}`;
}

export function verifyAdminSession(token: string): boolean {
  try {
    const [payload, suppliedSignature] = token.split(".");
    if (!payload || !suppliedSignature || !/^\d+$/.test(payload)) return false;
    if (Number(payload) <= Math.floor(Date.now() / 1000)) return false;

    const expected = sign(payload);
    const supplied = Buffer.from(suppliedSignature, "hex");
    const expectedBuffer = Buffer.from(expected, "hex");
    return supplied.length === expectedBuffer.length && timingSafeEqual(supplied, expectedBuffer);
  } catch {
    return false;
  }
}

export function isAdminRequest(request: NextRequest): boolean {
  const token = request.cookies.get(COOKIE_NAME)?.value;
  return token ? verifyAdminSession(token) : false;
}

export function getAdminCookieName(): string {
  return COOKIE_NAME;
}

export function getAdminCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict" as const,
    path: "/",
    maxAge: SESSION_DURATION,
  };
}
