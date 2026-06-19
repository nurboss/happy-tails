import { SignJWT, jwtVerify } from "jose";
import type { SessionPayload } from "./constants";
import { JWT_EXPIRY } from "./constants";

function getSecret() {
  const secret = process.env.JWT_SECRET ?? "dev-only-change-in-production-happytails";
  return new TextEncoder().encode(secret);
}

export async function signToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(JWT_EXPIRY)
    .sign(getSecret());
}

export async function verifyToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret());
    if (
      typeof payload.sub !== "string" ||
      typeof payload.email !== "string" ||
      typeof payload.role !== "string" ||
      typeof payload.name !== "string"
    ) {
      return null;
    }
    return {
      sub: payload.sub,
      email: payload.email,
      role: payload.role as SessionPayload["role"],
      name: payload.name,
    };
  } catch {
    return null;
  }
}
