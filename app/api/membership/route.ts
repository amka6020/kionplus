import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

function adminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("Supabase server environment is missing.");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

const plans: Record<number, number> = { 1: 8900, 2: 15900, 3: 21900, 6: 35900 };

async function getUser(request: NextRequest) {
  const auth = request.headers.get("authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (!token) return null;
  const { data, error } = await adminClient().auth.getUser(token);
  return error ? null : data.user;
}

export async function GET(request: NextRequest) {
  try {
    const user = await getUser(request);
    if (!user) return NextResponse.json({ error: "Нэвтэрнэ үү." }, { status: 401 });
    const db = adminClient();
    const { data, error } = await db.from("kinoplus_memberships")
      .select("id,plan_months,amount_mnt,status,created_at,expires_at,reviewed_at")
      .eq("user_id", user.id).order("created_at", { ascending: false }).limit(10);
    if (error) throw error;
    const active = (data || []).find((x) => x.status === "approved" && x.expires_at && new Date(x.expires_at).getTime() > Date.now()) || null;
    const pending = (data || []).find((x) => x.status === "pending") || null;
    return NextResponse.json({ active, pending, history: data || [] });
  } catch (error) {
    console.error("Membership GET:", error);
    return NextResponse.json({ error: "Гишүүнчлэлийн мэдээлэл авахад алдаа гарлаа." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getUser(request);
    if (!user) return NextResponse.json({ error: "Нэвтэрнэ үү." }, { status: 401 });
    const form = await request.formData();
    const months = Number(form.get("months"));
    const receipt = form.get("receipt");
    const amount = plans[months];
    if (!amount) return NextResponse.json({ error: "Багц буруу байна." }, { status: 400 });
    if (!(receipt instanceof File) || !receipt.type.startsWith("image/") || receipt.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: "5MB-аас бага JPG, PNG эсвэл WebP баримтын зураг оруулна уу." }, { status: 400 });
    }

    const db = adminClient();
    const { data: pending } = await db.from("kinoplus_memberships").select("id")
      .eq("user_id", user.id).eq("status", "pending").maybeSingle();
    if (pending) return NextResponse.json({ error: "Таны өмнөх хүсэлт шалгагдаж байна." }, { status: 409 });

    const ext = receipt.type === "image/png" ? "png" : receipt.type === "image/webp" ? "webp" : "jpg";
    const path = `${user.id}/${crypto.randomUUID()}.${ext}`;
    const bytes = Buffer.from(await receipt.arrayBuffer());
    const { error: uploadError } = await db.storage.from("membership-receipts").upload(path, bytes, {
      contentType: receipt.type, upsert: false,
    });
    if (uploadError) throw uploadError;

    const { data, error } = await db.from("kinoplus_memberships").insert({
      user_id: user.id,
      user_email: user.email || "",
      user_name: String(user.user_metadata?.full_name || ""),
      user_phone: String(user.user_metadata?.phone || ""),
      plan_months: months,
      amount_mnt: amount,
      status: "pending",
      receipt_path: path,
    }).select("id,plan_months,amount_mnt,status,created_at").single();
    if (error) {
      await db.storage.from("membership-receipts").remove([path]);
      throw error;
    }
    return NextResponse.json({ request: data }, { status: 201 });
  } catch (error) {
    console.error("Membership POST:", error);
    return NextResponse.json({ error: "Хүсэлт илгээхэд алдаа гарлаа. Дахин оролдоно уу." }, { status: 500 });
  }
}
