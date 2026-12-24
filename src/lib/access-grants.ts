import type { SupabaseClient } from "@supabase/supabase-js";

const OWNER_EMAIL = "honourmoses@gmail.com";

export type EffectiveAccess = {
  isAdmin: boolean;
  canManageAdmins: boolean;
  isPaidTv: boolean;
};

export async function syncAndGetEffectiveAccess(
  supabase: SupabaseClient,
  userId: string,
  email?: string | null
): Promise<EffectiveAccess> {
  const normalizedEmail = (email ?? "").trim().toLowerCase();
  const isOwner = normalizedEmail === OWNER_EMAIL;

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, can_manage_admins, is_paid_tv")
    .eq("id", userId)
    .maybeSingle();

  let grant: {
    role?: string | null;
    can_manage_admins?: boolean | null;
    is_paid_tv?: boolean | null;
  } | null = null;

  if (normalizedEmail) {
    const { data } = await supabase
      .from("admin_access_grants")
      .select("role, can_manage_admins, is_paid_tv")
      .eq("email", normalizedEmail)
      .maybeSingle();
    grant = data;
  }

  const role =
    isOwner || profile?.role === "admin" || grant?.role === "admin"
      ? "admin"
      : profile?.role ?? grant?.role ?? "viewer";

  const canManageAdmins =
    isOwner ||
    Boolean(profile?.can_manage_admins) ||
    Boolean(grant?.can_manage_admins);

  const isPaidTv =
    isOwner ||
    role === "admin" ||
    Boolean(profile?.is_paid_tv) ||
    Boolean(grant?.is_paid_tv);

  // Keep profiles in sync when a grant exists so existing queries also see it
  if (
    (grant &&
      (profile?.role !== role ||
        Boolean(profile?.can_manage_admins) !== canManageAdmins ||
        Boolean(profile?.is_paid_tv) !== isPaidTv)) ||
    isOwner
  ) {
    await supabase
      .from("profiles")
      .update({
        role,
        can_manage_admins: canManageAdmins,
        is_paid_tv: isPaidTv,
      })
      .eq("id", userId);
  }

  return {
    isAdmin: role === "admin",
    canManageAdmins,
    isPaidTv,
  };
}
