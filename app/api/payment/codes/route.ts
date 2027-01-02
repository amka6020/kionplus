import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { isAdminRequest } from "@/lib/admin-auth";

const PLANS: Record<number, number> = { 1: 8900, 2: 15900, 3: 21900, 6: 35900 };
function dbClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("Supabase server environment is missing.");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export async function GET(request: NextRequest) {
  if (!isAdminRequest(request)) return NextResponse.json({ error: "Админ эрх шаардлагатай." }, { status: 401 });
  try {
    const db = dbClient();
    const { data: codes, error } = await db.from("kinoplus_payment_codes").select("user_id,payment_code,created_at").order("created_at", { ascending: false }).limit(1000);
    if (error) throw error;
    const rows = await Promise.all((codes || []).map(async (item) => {
      const { data: userData } = await db.auth.admin.getUserById(item.user_id);
      const user = userData.user;
      const { data: membership } = await db.from("kinoplus_memberships")
        .select("plan_months,amount_mnt,expires_at,status,created_at")
        .eq("user_id", item.user_id).eq("status", "approved")
        .order("expires_at", { ascending: false }).limit(1).maybeSingle();
      return { ...item, email: user?.email || "", name: String(user?.user_metadata?.full_name || ""), phone: String(user?.user_metadata?.phone || ""), membership };
    }));
    return NextResponse.json({ users: rows });
  } catch (error) {
    console.error("Payment code list:", error);
    return NextResponse.json({ error: "Хэрэглэгчдийн код уншихад алдаа гарлаа." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  if (!isAdminRequest(request)) return NextResponse.json({ error: "Админ эрх шаардлагатай." }, { status: 401 });
  try {
    const body = await request.json();
    const code = String(body.code || "").trim().toUpperCase();
    const months = Number(body.months);
    if (!code || !PLANS[months]) return NextResponse.json({ error: "Код эсвэл багц буруу байна." }, { status: 400 });
    const db = dbClient();
    const { data: owner, error: ownerError } = await db.from("kinoplus_payment_codes").select("user_id,payment_code").eq("payment_code", code).single();
    if (ownerError || !owner) return NextResponse.json({ error: "Ийм төлбөрийн код олдсонгүй." }, { status: 404 });
    const now = new Date();
    const { data: previous } = await db.from("kinoplus_memberships").select("expires_at")
      .eq("user_id", owner.user_id).eq("status", "approved").gt("expires_at", now.toISOString())
      .order("expires_at", { ascending: false }).limit(1).maybeSingle();
    const starts = previous?.expires_at && new Date(previous.expires_at) > now ? new Date(previous.expires_at) : now;
    const expires = new Date(starts);
    expires.setUTCMonth(expires.getUTCMonth() + months);
    const { data: membership, error } = await db.from("kinoplus_memberships").insert({
      user_id: owner.user_id, plan_months: months, amount_mnt: PLANS[months], status: "approved",
      starts_at: starts.toISOString(), expires_at: expires.toISOString(),
    }).select("id,plan_months,amount_mnt,starts_at,expires_at,status").single();
    if (error) throw error;
    return NextResponse.json({ membership, message: `${code} кодын ${months} сарын эрх идэвхжлээ.` }, { status: 201 });
  } catch (error) {
    console.error("Payment code activation:", error);
    return NextResponse.json({ error: "Эрх идэвхжүүлэхэд алдаа гарлаа." }, { status: 500 });
  }
}
