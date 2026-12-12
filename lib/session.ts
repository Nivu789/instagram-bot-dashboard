import "server-only";

import { randomUUID } from "node:crypto";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

import { redis } from "@/lib/redis";

export const SESSION_COOKIE_NAME =
  process.env.NODE_ENV === "production"
    ? "__Host-admin_session"
    : "admin_session";

const SESSION_DURATION = 60 * 60 * 24;

const SESSION_PREFIX =
  "instagram-automation:session:";

const JWT_ISSUER = "instagram-automation";
const JWT_AUDIENCE = "admin-dashboard";

interface SessionPayload {
  email: string;
  role: "admin";
}

interface StoredSession {
  email: string;
  role: "admin";
  createdAt: string;
}

const getSecretKey = () => {
  const secret = process.env.JWT_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error(
      "Invalid JWT_SECRET configuration"
    );
  }

  return new TextEncoder().encode(secret);
};

const getSessionKey = (sessionId: string) =>
  `${SESSION_PREFIX}${sessionId}`;

// Verify JWT signature and required claims
const verifySessionToken = async (
  token: string
) => {
  const { payload } = await jwtVerify(
    token,
    getSecretKey(),
    {
      algorithms: ["HS256"],

      issuer: JWT_ISSUER,

      audience: JWT_AUDIENCE,

      requiredClaims: [
        "exp",
        "iat",
        "jti",
        "sub",
      ],

      maxTokenAge: SESSION_DURATION,
    }
  );

  if (
    typeof payload.email !== "string" ||
    typeof payload.jti !== "string" ||
    payload.role !== "admin" ||
    payload.sub !== payload.email ||
    payload.email !== process.env.ADMIN_EMAIL
  ) {
    throw new Error("Invalid session payload");
  }

  return {
    sessionId: payload.jti,
    email: payload.email,
    role: "admin" as const,
  };
};

// 1. Create a new session
export const createSession = async (
  email: string
) => {
  if (email !== process.env.ADMIN_EMAIL) {
    throw new Error("Invalid administrator");
  }

  const cookieStore = await cookies();

  const sessionId = randomUUID();

  const token = await new SignJWT({
    email,
    role: "admin",
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(email)
    .setJti(sessionId)
    .setIssuedAt()
    .setIssuer(JWT_ISSUER)
    .setAudience(JWT_AUDIENCE)
    .setExpirationTime(
      Math.floor(Date.now() / 1000) +
        SESSION_DURATION
    )
    .sign(getSecretKey());

  const session: StoredSession = {
    email,
    role: "admin",
    createdAt: new Date().toISOString(),
  };

  // Store the active session in Redis
  await redis.set(
    getSessionKey(sessionId),
    session,
    {
      ex: SESSION_DURATION,
    }
  );

  cookieStore.set(
    SESSION_COOKIE_NAME,
    token,
    {
      httpOnly: true,

      secure:
        process.env.NODE_ENV === "production",

      sameSite: "lax",

      maxAge: SESSION_DURATION,

      path: "/",
    }
  );
};

// 2. Retrieve and validate an active session
export const getSession =
  async (): Promise<SessionPayload | null> => {
    const cookieStore = await cookies();

    const token = cookieStore.get(
      SESSION_COOKIE_NAME
    )?.value;

    if (!token) return null;

    try {
      // Verify JWT
      const payload =
        await verifySessionToken(token);

      // Verify active Redis session
      const session =
        await redis.get<StoredSession>(
          getSessionKey(payload.sessionId)
        );

      if (
        !session ||
        session.email !== payload.email ||
        session.role !== "admin"
      ) {
        return null;
      }

      return {
        email: payload.email,
        role: "admin",
      };
    } catch {
      return null;
    }
  };

// 3. Revoke and delete a session
export const deleteSession = async () => {
  const cookieStore = await cookies();

  const token = cookieStore.get(
    SESSION_COOKIE_NAME
  )?.value;

  if (token) {
    const payload = await verifySessionToken(
      token
    ).catch(() => null);

    if (payload) {
      // Revoke the session on the server
      await redis.del(
        getSessionKey(payload.sessionId)
      );
    }
  }

  // Remove the browser cookie
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,

    secure:
      process.env.NODE_ENV === "production",

    sameSite: "lax",

    maxAge: 0,

    path: "/",
  });
};