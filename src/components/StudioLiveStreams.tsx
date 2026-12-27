"use client";

import React, { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Radio, Trash2 } from "lucide-react";

interface LiveRow {
  id: string;
  channel_id: string;
  youtube_url: string;
  youtube_id: string;
  title: string | null;
  sort_order: number;
}

function extractYouTubeId(url: string): string | null {
  const trimmed = url.trim();
  const patterns = [
    /(?:youtube\.com\/live\/)([A-Za-z0-9_-]{6,})/,
    /(?:youtu\.be\/)([A-Za-z0-9_-]{6,})/,
    /(?:youtube\.com\/watch\?v=|youtube\.com\/embed\/|youtube\.com\/v\/)([A-Za-z0-9_-]{6,})/,
  ];
  for (const re of patterns) {
    const m = trimmed.match(re);
    if (m?.[1]) return m[1];
  }
  return null;
}

export default function StudioLiveStreams({
  channelId,
  channelName,
}: {
  channelId: string;
  channelName: string;
}) {
  const supabase = createClient();
  const [rows, setRows] = useState<LiveRow[]>([]);
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const loadStreams = useCallback(async () => {
    if (!channelId) return;
    const { data, error } = await supabase
      .from("channel_live_streams")
      .select("id, channel_id, youtube_url, youtube_id, title, sort_order")
      .eq("channel_id", channelId)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });
    if (!error && Array.isArray(data)) {
      setRows(data as LiveRow[]);
    }
  }, [channelId, supabase]);

  useEffect(() => {
    void loadStreams();
  }, [loadStreams]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const vid = extractYouTubeId(url);
    if (!vid) {
      setMsg("Paste a valid YouTube live or watch URL.");
      return;
    }
    setBusy(true);
    setMsg("");
    const nextOrder = rows.length > 0 ? Math.max(...rows.map((r) => r.sort_order)) + 1 : 0;
    const { error } = await supabase.from("channel_live_streams").insert({
      channel_id: channelId,
      youtube_url: url.trim(),
      youtube_id: vid,
      title: title.trim() || null,
      sort_order: nextOrder,
      is_active: true,
    });
    setBusy(false);
    if (error) {
      setMsg(error.message);
      return;
    }
    setUrl("");
    setTitle("");
    setMsg("Added to Live Videos (plays at live edge, no loop clock).");
    await loadStreams();
  };

  const handleDelete = async (id: string) => {
    setBusy(true);
    setMsg("");
    const { error } = await supabase.from("channel_live_streams").delete().eq("id", id);
    setBusy(false);
    if (error) {
      setMsg(error.message);
      return;
    }
    setMsg("Removed live stream.");
    await loadStreams();
  };

  return (
    <section className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Radio className="w-4 h-4 text-red-500" />
          <h3 className="text-sm font-bold text-white">Live Videos (Live-Edge Only)</h3>
        </div>
        <span className="text-[11px] text-zinc-400">{channelName}</span>
      </div>
      <p className="text-xs text-zinc-400">
        Separate from the 24/7 loop schedule. Live videos jump straight to the live edge without using the loop clock.
      </p>

      <form onSubmit={handleAdd} className="space-y-2">
        <input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="YouTube Live URL (https://www.youtube.com/live/...)"
          className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-white placeholder:text-zinc-500"
        />
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Live title (optional)"
            className="flex-1 px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-white placeholder:text-zinc-500"
          />
          <button
            type="submit"
            disabled={busy}
            className="px-4 py-2 rounded-lg bg-red-600 text-white font-bold text-xs hover:bg-red-500 disabled:opacity-50"
          >
            + Add Live
          </button>
        </div>
      </form>

      {msg && <p className="text-xs text-emerald-400">{msg}</p>}

      <div className="space-y-1.5">
        {rows.map((r, i) => (
          <div
            key={r.id}
            className="flex items-center justify-between gap-2 bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs"
          >
            <div className="min-w-0">
              <div className="font-semibold text-zinc-100 truncate">
                {i + 1}. {r.title || "Live Broadcast"}
              </div>
              <div className="text-[11px] text-zinc-500 truncate">{r.youtube_url}</div>
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={() => handleDelete(r.id)}
              aria-label="Delete live stream"
              className="p-1.5 rounded bg-zinc-900 text-zinc-400 hover:text-red-400"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
