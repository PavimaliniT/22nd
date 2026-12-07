import { createHmac, timingSafeEqual } from "node:crypto";

const SESSION_COOKIE = "little_world_session";
const SESSION_DURATION_SECONDS = 8 * 60 * 60;

type SessionBody = { authenticated?: boolean; error?: string };

type SessionResult = {
  status: number;
  body: SessionBody;
  setCookie?: string;
};

function sessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET must be set to a random value of at least 32 characters.");
  }
  if (!process.env.BIRTHDAY_PASSWORD) {
    throw new Error("BIRTHDAY_PASSWORD must be set before password access can be enabled.");
  }
  return secret;
}

function signature(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

function isValidSession(cookieHeader: string | undefined, secret: string): boolean {
  const value = cookieHeader
    ?.split(";")
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith(`${SESSION_COOKIE}=`))
    ?.slice(SESSION_COOKIE.length + 1);
  if (!value) return false;

  const [payload, providedSignature] = value.split(".");
  if (!payload || !providedSignature) return false;
  const expectedSignature = signature(payload, secret);
  const expectedBuffer = Buffer.from(expectedSignature);
  const providedBuffer = Buffer.from(providedSignature);
  if (providedBuffer.length !== expectedBuffer.length || !timingSafeEqual(providedBuffer, expectedBuffer)) {
    return false;
  }

  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { expiresAt?: number };
    return typeof data.expiresAt === "number" && data.expiresAt > Date.now();
  } catch {
    return false;
  }
}

export function isAuthenticatedSession(cookieHeader: string | undefined): boolean {
  return isValidSession(cookieHeader, sessionSecret());
}

function cookie(value: string, maxAge: number): string {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${SESSION_COOKIE}=${value}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

export function handleSession(
  method: string | undefined,
  body: unknown,
  cookieHeader: string | undefined
): SessionResult {
  const secret = sessionSecret();

  if (method === "GET") {
    return { status: 200, body: { authenticated: isValidSession(cookieHeader, secret) } };
  }

  if (method === "DELETE") {
    return {
      status: 200,
      body: { authenticated: false },
      setCookie: cookie("", 0)
    };
  }

  if (method === "POST") {
    const password = typeof body === "object" && body !== null && "password" in body
      ? (body as { password?: unknown }).password
      : undefined;
    if (typeof password !== "string") {
      return { status: 400, body: { error: "Enter the secret password to continue." } };
    }

    const expected = process.env.BIRTHDAY_PASSWORD as string;
    const submittedHash = createHmac("sha256", secret).update(password).digest();
    const expectedHash = createHmac("sha256", secret).update(expected).digest();
    if (!timingSafeEqual(submittedHash, expectedHash)) {
      return { status: 401, body: { error: "That isn't quite the secret key. Try again." } };
    }

    const payload = Buffer.from(JSON.stringify({
      expiresAt: Date.now() + SESSION_DURATION_SECONDS * 1000
    })).toString("base64url");
    const token = `${payload}.${signature(payload, secret)}`;
    return {
      status: 200,
      body: { authenticated: true },
      setCookie: cookie(token, SESSION_DURATION_SECONDS)
    };
  }

  return { status: 405, body: { error: "Method not allowed." } };
}
