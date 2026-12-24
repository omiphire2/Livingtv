'use client';

import { useEffect, useState } from "react";

type AccessRow = {
  email: string;
  role: string;
  can_manage_admins: boolean;
  is_paid_tv: boolean;
};

type CallerInfo = {
  email: string;
  isOwner: boolean;
  canManageAdmins: boolean;
};

export function AdminAccessPanel() {
  const [caller, setCaller] = useState<CallerInfo | null>(null);
  const [rows, setRows] = useState<AccessRow[]>([]);
  const [emailInput, setEmailInput] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const loadData = async () => {
    const res = await fetch("/api/admin/access");
    if (!res.ok) return;
    const data = await res.json();
    setCaller(data.caller);

    const map = new Map<string, AccessRow>();
    for (const r of data.grants ?? []) {
      map.set(r.email.toLowerCase(), {
        email: r.email.toLowerCase(),
        role: r.role ?? "viewer",
        can_manage_admins: Boolean(r.can_manage_admins),
        is_paid_tv: Boolean(r.is_paid_tv),
      });
    }
    for (const p of data.profiles ?? []) {
      const e = (p.email ?? "").toLowerCase();
      if (!e) continue;
      map.set(e, {
        email: e,
        role: p.role ?? "viewer",
        can_manage_admins: Boolean(p.can_manage_admins),
        is_paid_tv: Boolean(p.is_paid_tv),
      });
    }
    setRows(Array.from(map.values()).sort((a, b) => a.email.localeCompare(b.email)));
  };

  useEffect(() => {
    loadData();
  }, []);

  const act = async (action: string, email: string, extra: Record<string, unknown> = {}) => {
    setLoading(true);
    setStatus(null);
    const res = await fetch("/api/admin/access", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, email, ...extra }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setStatus(data.error || "Action failed.");
    } else {
      setStatus("Saved to Supabase profiles & grants.");
      if (email === emailInput.trim()) setEmailInput("");
      await loadData();
    }
    setLoading(false);
  };

  const admins = rows.filter((r) => r.role === "admin");
  const paidTv = rows.filter((r) => r.is_paid_tv);

  return (
    <section className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-white">Admin &amp; Paid TV Access</h2>
        {caller && (
          <span className="text-xs text-zinc-400">
            {caller.isOwner
              ? "Owner (Full Admin Control)"
              : caller.canManageAdmins
              ? "Delegated Admin Manager"
              : "Admin (Paid TV Only)"}
          </span>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="email"
          value={emailInput}
          onChange={(e) => setEmailInput(e.target.value)}
          placeholder="user@gmail.com"
          className="flex-1 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
        />
        {caller?.canManageAdmins && (
          <button
            type="button"
            disabled={loading || !emailInput.trim()}
            onClick={() => act("add_admin", emailInput.trim())}
            className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
          >
            + Add Admin
          </button>
        )}
        <button
          type="button"
          disabled={loading || !emailInput.trim()}
          onClick={() => act("add_paid_tv", emailInput.trim())}
          className="rounded-lg bg-sky-600 px-3 py-2 text-xs font-semibold text-white hover:bg-sky-500 disabled:opacity-50"
        >
          + Add Paid TV
        </button>
      </div>

      {status && <p className="text-xs text-emerald-400">{status}</p>}

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-400">
            Admins ({admins.length})
          </h3>
          <div className="space-y-2">
            {admins.map((a) => {
              const isOwnerRow = a.email === "honourmoses@gmail.com";
              return (
                <div
                  key={a.email}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-zinc-800 bg-zinc-900/70 px-3 py-2 text-xs"
                >
                  <div>
                    <p className="font-medium text-white">{a.email}</p>
                    <p className="text-[11px] text-zinc-400">
                      {isOwnerRow
                        ? "Owner (cannot be removed)"
                        : a.can_manage_admins
                        ? "Can add/remove admins"
                        : "Standard admin"}
                    </p>
                  </div>
                  {!isOwnerRow && caller?.canManageAdmins && (
                    <div className="flex items-center gap-1.5">
                      {caller.isOwner && (
                        <button
                          type="button"
                          disabled={loading}
                          onClick={() =>
                            act("toggle_manage_admins", a.email, {
                              canManageAdmins: !a.can_manage_admins,
                            })
                          }
                          className="rounded border border-amber-500/40 px-2 py-1 text-[11px] text-amber-300 hover:bg-amber-500/10"
                        >
                          {a.can_manage_admins ? "Revoke Delegate" : "Allow Manage Admins"}
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => act("remove_admin", a.email)}
                        className="rounded border border-red-500/40 px-2 py-1 text-[11px] text-red-300 hover:bg-red-500/10"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-400">
            Paid TV Members ({paidTv.length})
          </h3>
          <div className="space-y-2">
            {paidTv.map((p) => (
              <div
                key={p.email}
                className="flex items-center justify-between gap-2 rounded-lg border border-zinc-800 bg-zinc-900/70 px-3 py-2 text-xs"
              >
                <span className="font-medium text-white">{p.email}</span>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => act("remove_paid_tv", p.email)}
                  className="rounded border border-red-500/40 px-2 py-1 text-[11px] text-red-300 hover:bg-red-500/10"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
