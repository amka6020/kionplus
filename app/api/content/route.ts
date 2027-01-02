import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { isAdminRequest } from "@/lib/admin-auth";
export const runtime = "nodejs";
const TABLE = "kinoplus_content";
const CONTENT_ID = "main";
function dbClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("Supabase server environment is missing.");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
async function hasActiveMembership(request: NextRequest) {
  const header = request.headers.get("authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) return false;
  const db = dbClient();
  const { data: auth, error: authError } = await db.auth.getUser(token);
  if (authError || !auth.user) return false;
  const { data, error } = await db.from("kinoplus_memberships").select("id")
    .eq("user_id", auth.user.id).eq("status", "approved")
    .gt("expires_at", new Date().toISOString()).order("expires_at", { ascending: false }).limit(1).maybeSingle();
  return !error && !!data;
}
function hideVideoFields(movies: any[], series: any[]) {
  return {
    movies: movies.map(({ videoId, abyssUrl, ...movie }) => ({ ...movie })),
    series: series.map((item) => ({ ...item, episodes: Array.isArray(item.episodes)
      ? item.episodes.map(({ videoId, abyssUrl, ...episode }: any) => ({ ...episode })) : [] })),
  };
}
export async function GET(request: NextRequest) {
  try {
    const { data, error } = await dbClient().from(TABLE).select("movies, series").eq("id", CONTENT_ID).maybeSingle();
    if (error) throw error;
    const movies = Array.isArray(data?.movies) ? data.movies : [];
    const series = Array.isArray(data?.series) ? data.series : [];
    const privileged = isAdminRequest(request) || await hasActiveMembership(request);
    return NextResponse.json(privileged ? { movies, series } : hideVideoFields(movies, series),
      { headers: { "Cache-Control": "no-store, max-age=0" } });
  } catch (error) {
    console.error("KINOplus content GET error:", error);
    return NextResponse.json({ error: "Контент уншихад алдаа гарлаа." }, { status: 500 });
  }
}
export async function PUT(request: NextRequest) {
  if (!isAdminRequest(request)) return NextResponse.json({ error: "Админ эрх шаардлагатай." }, { status: 401 });
  try {
    const body = await request.json();
    if (!body || !Array.isArray(body.movies) || !Array.isArray(body.series)) return NextResponse.json({ error: "Мэдээллийн формат буруу байна." }, { status: 400 });
    const { error } = await dbClient().from(TABLE).upsert({ id: CONTENT_ID, movies: body.movies, series: body.series, updated_at: new Date().toISOString() }, { onConflict: "id" });
    if (error) throw error;
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("KINOplus content PUT error:", error);
    return NextResponse.json({ error: "Контент хадгалахад алдаа гарлаа." }, { status: 500 });
  }
}
