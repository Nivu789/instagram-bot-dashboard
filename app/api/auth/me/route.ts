import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";

export async function GET() {
  const session = await getSession();

  if (!session) {
    return NextResponse.json(
      {
        success: false,
        message: "Unauthorized",
      },
      { status: 401 }
    );
  }

  return NextResponse.json(
    {
      success: true,
      data: session,
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}