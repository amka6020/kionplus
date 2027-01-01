import { NextRequest, NextResponse } from "next/server";
import {
  createAdminSession,
  getAdminCookieName,
  getAdminCookieOptions,
} from "../../../../lib/admin-auth";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminPassword) {
      return NextResponse.json(
        { error: "Админы нууц үг тохируулаагүй байна." },
        { status: 500 }
      );
    }

    const body = await request.json();
    const password = body?.password;

    if (typeof password !== "string" || password !== adminPassword) {
      return NextResponse.json(
        { error: "Нууц үг буруу байна." },
        { status: 401 }
      );
    }

    const response = NextResponse.json({ success: true });

    response.cookies.set(
      getAdminCookieName(),
      createAdminSession(),
      getAdminCookieOptions()
    );

    return response;
  } catch (error) {
    console.error("Admin login error:", error);

    return NextResponse.json(
      { error: "Нэвтрэх үед алдаа гарлаа." },
      { status: 500 }
    );
  }
}