import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

const OWNER_EMAIL = "honourmoses@gmail.com";

export async function GET() {
  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll() {},
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.id) {
    return NextResponse.json({ isAdmin: false, canManageAdmins: false, isPaidTv: false });
  }

  const adminDb = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } }
  );

  const email = (user.email ?? "").trim().toLowerCase();
  const isOwner = email === OWNER_EMAIL;

  const { data: profile } = await adminDb
    .from("profiles")
    .select("role, can_manage_admins, is_paid_tv, email")
    .eq("id", user.id)
    .maybeSingle();

  const { data: grant } = email
    ? await adminDb
        .from("admin_access_grants")
        .select("role, can_manage_admins, is_paid_tv")
        .eq("email", email)
        .maybeSingle()
    : { data: null };

  const isAdmin = isOwner || profile?.role === "admin" || grant?.role === "admin";
  const canManageAdmins =
    isOwner || Boolean(profile?.can_manage_admins) || Boolean(grant?.can_manage_admins);
  const isPaidTv =
    isOwner || isAdmin || Boolean(profile?.is_paid_tv) || Boolean(grant?.is_paid_tv);

  await adminDb
    .from("profiles")
    .update({
      email: email || profile?.email || null,
      role: isAdmin ? "admin" : profile?.role ?? "viewer",
      can_manage_admins: canManageAdmins,
      is_paid_tv: isPaidTv,
    })
    .eq("id", user.id);

  return NextResponse.json({ isAdmin, canManageAdmins, isPaidTv });
}
