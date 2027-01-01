import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY;

function getSupabase() {
  if (!supabaseUrl || !supabaseSecretKey) {
    throw new Error("Supabase environment variables тохируулаагүй байна.");
  }

  return createClient(supabaseUrl, supabaseSecretKey);
}

const TABLE = "kinoplus_content";
const CONTENT_ID = "main";

export async function GET() {
  try {
    const supabase = getSupabase();

    const { data, error } = await supabase
      .from(TABLE)
      .select("movies, series")
      .eq("id", CONTENT_ID)
      .maybeSingle();

    if (error) throw error;

    return NextResponse.json({
      movies: data?.movies ?? [],
      series: data?.series ?? [],
    });
  } catch (error) {
    console.error("Content GET error:", error);

    return NextResponse.json(
      { error: "Контент уншихад алдаа гарлаа" },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();

    if (
      !Array.isArray(body.movies) ||
      !Array.isArray(body.series)
    ) {
      return NextResponse.json(
        { error: "Мэдээллийн формат буруу байна" },
        { status: 400 }
      );
    }

    const supabase = getSupabase();

    const { error } = await supabase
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
    console.error("Content PUT error:", error);

    return NextResponse.json(
      { error: "Контент хадгалахад алдаа гарлаа" },
      { status: 500 }
    );
  }
}