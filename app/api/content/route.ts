import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { isAdminRequest } from "../../../lib/admin-auth";

export const dynamic = "force-dynamic";

const TABLE = "kinoplus_content";
const CONTENT_ID = "main";

function getSupabase() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY;

  if (!supabaseUrl || !supabaseSecretKey) {
    throw new Error("Supabase environment variables are missing.");
  }

  return createClient(supabaseUrl, supabaseSecretKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export async function GET() {
  try {
    const { data, error } = await getSupabase()
      .from(TABLE)
      .select("movies, series")
      .eq("id", CONTENT_ID)
      .maybeSingle();

    if (error) throw error;

    return NextResponse.json(
      {
        movies: data?.movies ?? [],
        series: data?.series ?? [],
      },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (error) {
    console.error("KINOplus GET error:", error);

    return NextResponse.json(
      { error: "Контент уншихад алдаа гарлаа" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json(
      { error: "Админ эрх шаардлагатай." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();

    if (
      !body ||
      !Array.isArray(body.movies) ||
      !Array.isArray(body.series)
    ) {
      return NextResponse.json(
        { error: "Мэдээллийн формат буруу байна" },
        { status: 400 }
      );
    }

    const { error } = await getSupabase()
      .from(TABLE)
      .upsert(
        {
          id: CONTENT_ID,
          movies: body.movies,
          series: body.series,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      );

    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("KINOplus PUT error:", error);

    return NextResponse.json(
      { error: "Контент хадгалахад алдаа гарлаа" },
      { status: 500 }
    );
  }
}