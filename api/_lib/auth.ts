import type { VercelRequest, VercelResponse } from "@vercel/node";
import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";

const COOKIE_NAME = "cuny311_admin";
const SESSION_HOURS = 8;

function sessionKey() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET must contain at least 32 characters.");
  }
  return new TextEncoder().encode(secret);
}

function readCookie(req: VercelRequest, name: string) {
  const cookieHeader = req.headers.cookie;
  if (!cookieHeader) return undefined;
  return cookieHeader
    .split(";")
    .map((part) => part.trim().split("="))
    .find(([key]) => key === name)?.[1];
}

export async function credentialsAreValid(email: string, password: string) {
  const expectedEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const passwordHash = process.env.ADMIN_PASSWORD_HASH;
  if (!expectedEmail || !passwordHash) {
    throw new Error("Administrator credentials are not configured.");
  }
  return (
    email.trim().toLowerCase() === expectedEmail &&
    (await bcrypt.compare(password, passwordHash))
  );
}

export async function createAdminSession(email: string) {
  return new SignJWT({ role: "admin", email: email.toLowerCase() })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_HOURS}h`)
    .sign(sessionKey());
}

export function setSessionCookie(res: VercelResponse, token: string) {
  const secure = process.env.VERCEL === "1" ? "; Secure" : "";
  res.setHeader(
    "Set-Cookie",
    `${COOKIE_NAME}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${SESSION_HOURS * 3600}${secure}`,
  );
}

export function clearSessionCookie(res: VercelResponse) {
  const secure = process.env.VERCEL === "1" ? "; Secure" : "";
  res.setHeader(
    "Set-Cookie",
    `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${secure}`,
  );
}

export async function isAdmin(req: VercelRequest) {
  const token = readCookie(req, COOKIE_NAME);
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(token, sessionKey());
    return payload.role === "admin";
  } catch {
    return false;
  }
}
