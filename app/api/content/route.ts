import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY;
const TABLE = "kinoplus_content";
const CONTENT_ID = "main";

function getSupabase() {
  if (!supabaseUrl || !supabaseSecretKey) {
    throw new Error("Supabase environment variables are missing.");
  }
  return createClient(supabaseUrl, supabaseSecretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function GET() {
  try {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from(TABLE)
      .select("movies, series")
      .eq("id", CONTENT_ID)
      .maybeSingle();
    if (error) throw error;
    return NextResponse.json(
      { movies: data?.movies ?? [], series: data?.series ?? [] },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (error) {
    console.error("KINOplus content GET failed:", error);
    return NextResponse.json({ error: "Контент уншихад алдаа гарлаа" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body: unknown = await request.json();
    if (!body || typeof body !== "object" ||
        !Array.isArray((body as { movies?: unknown }).movies) ||
        !Array.isArray((body as { series?: unknown }).series)) {
      return NextResponse.json({ error: "Мэдээллийн формат буруу байна" }, { status: 400 });
    }
    const { movies, series } = body as { movies: unknown[]; series: unknown[] };
    const supabase = getSupabase();
    const { error } = await supabase.from(TABLE).upsert({
      id: CONTENT_ID,
      movies,
      series,
      updated_at: new Date().toISOString(),
    }, { onConflict: "id" });
    if (error) throw error;
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("KINOplus content PUT failed:", error);
    return NextResponse.json({ error: "Контент хадгалахад алдаа гарлаа" }, { status: 500 });
  }
}
