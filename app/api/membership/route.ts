import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

function dbClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("Supabase server environment is missing.");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

async function getUser(request: NextRequest) {
  const header = request.headers.get("authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) return null;
  const { data, error } = await dbClient().auth.getUser(token);
  return error ? null : data.user;
}

export async function GET(request: NextRequest) {
  try {
    const user = await getUser(request);
    if (!user) return NextResponse.json({ error: "Нэвтэрнэ үү." }, { status: 401 });
    const db = dbClient();
    let { data: codeRow, error: codeError } = await db.from("kinoplus_payment_codes")
      .select("payment_code").eq("user_id", user.id).maybeSingle();
    if (codeError) throw codeError;
    // Safety fallback for accounts created before the database trigger was installed.
    if (!codeRow) {
      const { data: inserted, error } = await db.from("kinoplus_payment_codes")
        .insert({ user_id: user.id, payment_code: `KP-${crypto.randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase()}` })
        .select("payment_code").single();
      if (error) throw error;
      codeRow = inserted;
    }
    const { data: memberships, error: membershipError } = await db.from("kinoplus_memberships")
      .select("id,plan_months,amount_mnt,status,created_at,starts_at,expires_at")
      .eq("user_id", user.id).eq("status", "approved")
      .gt("expires_at", new Date().toISOString()).order("expires_at", { ascending: false }).limit(10);
    if (membershipError) throw membershipError;
    const active = memberships?.[0] || null;
    return NextResponse.json({ paymentCode: codeRow.payment_code, active, history: memberships || [] },
      { headers: { "Cache-Control": "no-store, max-age=0" } });
  } catch (error) {
    console.error("Membership status:", error);
    return NextResponse.json({ error: "Гишүүнчлэлийн мэдээлэл авахад алдаа гарлаа." }, { status: 500 });
  }
}
