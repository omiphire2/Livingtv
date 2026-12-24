import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

const OWNER_EMAIL = "honourmoses@gmail.com";

function getAdminSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY on server.");
  }
  return createClient(url, serviceKey, { auth: { persistSession: false } });
}

async function getCaller() {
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
  if (!user?.email) return null;

  const adminDb = getAdminSupabase();
  const { data: profile } = await adminDb
    .from("profiles")
    .select("id, email, role, can_manage_admins")
    .eq("id", user.id)
    .maybeSingle();

  const email = user.email.toLowerCase();
  const isOwner = email === OWNER_EMAIL;
  const isAdmin = isOwner || profile?.role === "admin";
  const canManageAdmins = isOwner || Boolean(profile?.can_manage_admins);

  return { id: user.id, email, isOwner, isAdmin, canManageAdmins };
}

async function findAuthUserIdByEmail(adminDb: ReturnType<typeof getAdminSupabase>, email: string) {
  let page = 1;
  while (page <= 10) {
    const { data, error } = await adminDb.auth.admin.listUsers({ page, perPage: 200 });
    if (error || !data?.users?.length) break;
    const match = data.users.find((u) => (u.email || "").toLowerCase() === email);
    if (match) return match.id;
    if (data.users.length < 200) break;
    page += 1;
  }
  return null;
}

async function applyProfilePatch(
  adminDb: ReturnType<typeof getAdminSupabase>,
  email: string,
  patch: Record<string, unknown>
) {
  const { data: updatedByEmail, error: emailErr } = await adminDb
    .from("profiles")
    .update({ email, ...patch })
    .ilike("email", email)
    .select("id");

  if (emailErr) return emailErr;
  if (updatedByEmail && updatedByEmail.length > 0) return null;

  const authUserId = await findAuthUserIdByEmail(adminDb, email);
  if (!authUserId) return null;

  const { error: upsertErr } = await adminDb
    .from("profiles")
    .upsert({ id: authUserId, email, ...patch }, { onConflict: "id" });

  return upsertErr ?? null;
}

export async function GET() {
  try {
    const caller = await getCaller();
    if (!caller || !caller.isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const adminDb = getAdminSupabase();
    const { data: profiles, error: pErr } = await adminDb
      .from("profiles")
      .select("id, email, role, can_manage_admins, is_paid_tv")
      .or("role.eq.admin,is_paid_tv.eq.true")
      .order("email", { ascending: true });

    if (pErr) {
      return NextResponse.json({ error: pErr.message }, { status: 500 });
    }

    const { data: grants, error: gErr } = await adminDb
      .from("admin_access_grants")
      .select("email, role, can_manage_admins, is_paid_tv, granted_by, updated_at")
      .order("email", { ascending: true });

    if (gErr) {
      return NextResponse.json({ error: gErr.message }, { status: 500 });
    }

    return NextResponse.json({
      caller: {
        email: caller.email,
        isOwner: caller.isOwner,
        canManageAdmins: caller.canManageAdmins,
      },
      profiles: profiles ?? [],
      grants: grants ?? [],
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Server error" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const caller = await getCaller();
    if (!caller || !caller.isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const action = String(body.action ?? "");
    const targetEmail = String(body.email ?? "").trim().toLowerCase();

    if (!targetEmail || !targetEmail.includes("@")) {
      return NextResponse.json({ error: "Valid email is required" }, { status: 400 });
    }

    const adminDb = getAdminSupabase();

    if (action === "add_paid_tv" || action === "remove_paid_tv") {
      const isPaidTv = action === "add_paid_tv";
      const pErr = await applyProfilePatch(adminDb, targetEmail, { is_paid_tv: isPaidTv });
      if (pErr) return NextResponse.json({ error: pErr.message }, { status: 500 });

      const { error: gErr } = await adminDb.from("admin_access_grants").upsert(
        {
          email: targetEmail,
          is_paid_tv: isPaidTv,
          granted_by: caller.email,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "email" }
      );
      if (gErr) return NextResponse.json({ error: gErr.message }, { status: 500 });

      return NextResponse.json({ ok: true });
    }

    if (!caller.canManageAdmins) {
      return NextResponse.json(
        { error: "Only honourmoses@gmail.com or delegated admins can manage admins." },
        { status: 403 }
      );
    }

    if (targetEmail === OWNER_EMAIL && action !== "add_admin") {
      return NextResponse.json(
        { error: "Cannot modify or remove the owner account." },
        { status: 400 }
      );
    }

    if (action === "add_admin") {
      const pErr = await applyProfilePatch(adminDb, targetEmail, { role: "admin" });
      if (pErr) return NextResponse.json({ error: pErr.message }, { status: 500 });

      const { error: gErr } = await adminDb.from("admin_access_grants").upsert(
        {
          email: targetEmail,
          role: "admin",
          granted_by: caller.email,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "email" }
      );
      if (gErr) return NextResponse.json({ error: gErr.message }, { status: 500 });

      return NextResponse.json({ ok: true });
    }

    if (action === "remove_admin") {
      const pErr = await applyProfilePatch(adminDb, targetEmail, {
        role: "viewer",
        can_manage_admins: false,
      });
      if (pErr) return NextResponse.json({ error: pErr.message }, { status: 500 });

      const { error: gErr } = await adminDb
        .from("admin_access_grants")
        .update({
          role: "viewer",
          can_manage_admins: false,
          granted_by: caller.email,
          updated_at: new Date().toISOString(),
        })
        .eq("email", targetEmail);
      if (gErr) return NextResponse.json({ error: gErr.message }, { status: 500 });

      return NextResponse.json({ ok: true });
    }

    if (action === "toggle_manage_admins") {
      if (!caller.isOwner) {
        return NextResponse.json(
          { error: "Only honourmoses@gmail.com can grant or revoke admin-management permission." },
          { status: 403 }
        );
      }
      const allow = Boolean(body.canManageAdmins);
      const pErr = await applyProfilePatch(adminDb, targetEmail, {
        role: "admin",
        can_manage_admins: allow,
      });
      if (pErr) return NextResponse.json({ error: pErr.message }, { status: 500 });

      const { error: gErr } = await adminDb.from("admin_access_grants").upsert(
        {
          email: targetEmail,
          role: "admin",
          can_manage_admins: allow,
          granted_by: caller.email,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "email" }
      );
      if (gErr) return NextResponse.json({ error: gErr.message }, { status: 500 });

      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Server error" },
      { status: 500 }
    );
  }
}
