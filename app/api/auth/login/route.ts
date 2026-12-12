import { NextResponse } from "next/server";
import { ipAddress } from "@vercel/functions";
import bcrypt from "bcryptjs";

import { loginSchema } from "@/schemas/auth.schema";
import { createSession } from "@/lib/session";
import { loginRateLimiter } from "@/lib/rate-limit";
import { isTrustedOrigin } from "@/lib/request-security";

export async function POST(request: Request) {
  try {
    // 1. Validate request origin
    if (!isTrustedOrigin(request)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid request origin",
        },
        { status: 403 }
      );
    }

    // 2. Identify the client
    const ip = ipAddress(request) ?? "unknown";

    // 3. Apply login rate limiting
    try {
      const rateLimit = await loginRateLimiter.limit(ip);

      // Upstash may allow requests when its timeout is reached.
      // Reject them instead for this authentication endpoint.
      if (rateLimit.reason === "timeout") {
        return NextResponse.json(
          {
            success: false,
            message: "Authentication temporarily unavailable",
          },
          { status: 503 }
        );
      }

      if (!rateLimit.success) {
        const retryAfter = Math.max(
          1,
          Math.ceil(
            (rateLimit.reset - Date.now()) / 1000
          )
        );

        return NextResponse.json(
          {
            success: false,
            message:
              "Too many login attempts. Please try again later.",
          },
          {
            status: 429,
            headers: {
              "Retry-After": String(retryAfter),
              "X-RateLimit-Limit": String(rateLimit.limit),
              "X-RateLimit-Remaining": String(
                rateLimit.remaining
              ),
              "X-RateLimit-Reset": String(
                Math.ceil(rateLimit.reset / 1000)
              ),
              "Cache-Control": "no-store",
            },
          }
        );
      }
    } catch {
      console.error("Login rate limiter unavailable");

      return NextResponse.json(
        {
          success: false,
          message: "Authentication temporarily unavailable",
        },
        { status: 503 }
      );
    }

    // 4. Parse and validate request body
    const body = await request.json().catch(() => null);

    const result = loginSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid login credentials",
        },
        { status: 400 }
      );
    }

    const { email, password } = result.data;

    // 5. Prevent bcrypt password truncation
    if (bcrypt.truncates(password)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid login credentials",
        },
        { status: 400 }
      );
    }

    // 6. Validate server configuration
    const adminEmail = process.env.ADMIN_EMAIL;
    const passwordHash = process.env.ADMIN_PASSWORD_HASH;

    if (!adminEmail || !passwordHash) {
      return NextResponse.json(
        {
          success: false,
          message: "Authentication is not configured",
        },
        { status: 503 }
      );
    }

    // 7. Verify password
    const isPasswordValid = await bcrypt.compare(
      password,
      passwordHash
    );

    if (email !== adminEmail || !isPasswordValid) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid email or password",
        },
        { status: 401 }
      );
    }

    // 8. Create authenticated session
    await createSession(email);

    return NextResponse.json(
      {
        success: true,
        message: "Login successful",
        data: {
          email,
          role: "admin",
        },
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch {
    console.error("Unexpected login failure");

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
      },
      { status: 500 }
    );
  }
}