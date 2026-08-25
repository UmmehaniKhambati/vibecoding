import { SignJWT, jwtVerify } from "jose";

const secretRaw = process.env.SESSION_SECRET;
if (!secretRaw || secretRaw.length < 24) {
  throw new Error(
    "SESSION_SECRET must be set in .env.local (at least 24 characters). " +
      "Generate one: node -e \"console.log(require('crypto').randomBytes(32).toString('hex'))\""
  );
}
const secret = new TextEncoder().encode(secretRaw);

export const SESSION_COOKIE = "bvct_session";

export async function createSession(username: string) {
  return new SignJWT({ sub: username, role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret);
}

export async function verifySession(token: string) {
  try {
    const { payload } = await jwtVerify(token, secret);
    return payload;
  } catch {
    return null;
  }
}
