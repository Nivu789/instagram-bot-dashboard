import { NextResponse } from "next/server";

import { deleteSession } from "@/lib/session";
import { isTrustedOrigin } from "@/lib/request-security";

export async function POST(request: Request) {
  try {
    if (!isTrustedOrigin(request)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid request origin",
        },
        { status: 403 }
      );
    }

    await deleteSession();

    return NextResponse.json(
      {
        success: true,
        message: "Logged out successfully",
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch {
    console.error("Logout failed");

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
      },
      { status: 500 }
    );
  }
}