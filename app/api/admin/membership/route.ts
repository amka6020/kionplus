import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { isAdminRequest } from "@/lib/admin-auth";

export const runtime = "nodejs";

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
    const { data, error } = await db.from("kinoplus_memberships").select("*")
      .order("created_at", { ascending: false }).limit(300);
    if (error) throw error;
    const rows = await Promise.all((data || []).map(async (row) => {
      const { data: signed } = await db.storage.from("membership-receipts")
        .createSignedUrl(row.receipt_path, 60 * 30);
      return { ...row, receipt_url: signed?.signedUrl || null };
    }));
    return NextResponse.json({ requests: rows });
  } catch (error) {
    console.error("Admin memberships GET:", error);
    return NextResponse.json({ error: "Төлбөрийн хүсэлтүүдийг уншихад алдаа гарлаа." }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  if (!isAdminRequest(request)) return NextResponse.json({ error: "Админ эрх шаардлагатай." }, { status: 401 });
  try {
    const body = await request.json();
    const id = String(body.id || "");
    const decision = String(body.decision || "");
    if (!id || !["approve", "reject"].includes(decision)) {
      return NextResponse.json({ error: "Хүсэлтийн мэдээлэл буруу." }, { status: 400 });
    }
    const db = dbClient();
    const { data: row, error: readError } = await db.from("kinoplus_memberships")
      .select("id,status,plan_months").eq("id", id).single();
    if (readError || !row) return NextResponse.json({ error: "Хүсэлт олдсонгүй." }, { status: 404 });
    if (row.status !== "pending") return NextResponse.json({ error: "Энэ хүсэлтийг өмнө нь шийдвэрлэсэн байна." }, { status: 409 });

    const reviewedAt = new Date();
    const update: Record<string, unknown> = {
      status: decision === "approve" ? "approved" : "rejected",
      reviewed_at: reviewedAt.toISOString(),
    };
    if (decision === "approve") {
      const { data: requestOwner, error: ownerError } = await db.from("kinoplus_memberships")
        .select("user_id").eq("id", id).single();
      if (ownerError || !requestOwner) throw ownerError || new Error("Хэрэглэгч олдсонгүй.");
      const { data: previous } = await db.from("kinoplus_memberships").select("expires_at")
        .eq("user_id", requestOwner.user_id).eq("status", "approved")
        .gt("expires_at", reviewedAt.toISOString()).order("expires_at", { ascending: false }).limit(1).maybeSingle();
      const start = previous?.expires_at && new Date(previous.expires_at) > reviewedAt
        ? new Date(previous.expires_at) : reviewedAt;
      const expiry = new Date(start);
      expiry.setUTCMonth(expiry.getUTCMonth() + Number(row.plan_months));
      update.expires_at = expiry.toISOString();
    }
    const { data, error } = await db.from("kinoplus_memberships").update(update)
      .eq("id", id).eq("status", "pending").select("id,status,expires_at,reviewed_at").single();
    if (error) throw error;
    return NextResponse.json({ request: data });
  } catch (error) {
    console.error("Admin memberships PATCH:", error);
    return NextResponse.json({ error: "Хүсэлтийг шийдвэрлэхэд алдаа гарлаа." }, { status: 500 });
  }
}
