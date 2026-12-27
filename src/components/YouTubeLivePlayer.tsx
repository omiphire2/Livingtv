"use client";

import React, { useEffect, useRef, useState } from "react";

export interface LiveStreamItem {
  id: string;
  youtube_url: string;
  youtube_id: string;
  title?: string | null;
  sort_order?: number;
}

interface LiveYTPlayer {
  loadVideoById?: (videoId: string) => void;
  seekTo?: (seconds: number, allowSeekAhead: boolean) => void;
  getDuration?: () => number;
  playVideo?: () => void;
  mute?: () => void;
  unMute?: () => void;
  isMuted?: () => boolean;
  destroy?: () => void;
}

let liveYtApiPromise: Promise<void> | null = null;

function ensureYtApi(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.YT?.Player) return Promise.resolve();
  if (liveYtApiPromise) return liveYtApiPromise;
  liveYtApiPromise = new Promise<void>((resolve) => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prev?.();
      resolve();
    };
    const existing = document.querySelector('script[src*="youtube.com/iframe_api"]');
    if (!existing) {
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(tag);
    }
  });
  return liveYtApiPromise;
}

function jumpToEdge(player: LiveYTPlayer | null) {
  if (!player) return;
  const dur = player.getDuration?.() ?? 0;
  if (dur > 5) {
    player.seekTo?.(dur, true);
  }
  player.playVideo?.();
}

export default function YouTubeLivePlayer({
  streams,
  channelName,
}: {
  streams: LiveStreamItem[];
  channelName: string;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const hostRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<LiveYTPlayer | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [muted, setMuted] = useState(true);

  const active = streams[selectedIdx] || streams[0];

  useEffect(() => {
    if (!active?.youtube_id || !hostRef.current) return;
    let cancelled = false;
    let retryTimer: number | undefined;

    ensureYtApi().then(() => {
      if (cancelled || !hostRef.current || !window.YT?.Player) return;
      try { playerRef.current?.destroy?.(); } catch {}
      playerRef.current = null;

      hostRef.current.innerHTML = "";
      const mount = document.createElement("div");
      mount.className = "w-full h-full";
      hostRef.current.appendChild(mount);

      const playingCode = (window.YT as unknown as { PlayerState?: { PLAYING?: number } }).PlayerState?.PLAYING ?? 1;
      let jumpedOnce = false;

      const player = new (window.YT as unknown as { Player: new (el: HTMLElement, opts: Record<string, unknown>) => LiveYTPlayer }).Player(mount, {
        videoId: active.youtube_id,
        playerVars: {
          autoplay: 1,
          mute: 1,
          playsinline: 1,
          rel: 0,
          modestbranding: 1,
          iv_load_policy: 3,
        },
        events: {
          onReady: (ev: { target: LiveYTPlayer }) => {
            playerRef.current = ev.target;
            ev.target.mute?.();
            ev.target.playVideo?.();
            let attempts = 0;
            retryTimer = window.setInterval(() => {
              attempts += 1;
              const dur = ev.target.getDuration?.() ?? 0;
              if (dur > 5) {
                ev.target.seekTo?.(dur, true);
                jumpedOnce = true;
                window.clearInterval(retryTimer);
              } else if (attempts >= 12) {
                window.clearInterval(retryTimer);
              }
            }, 600);
          },
          onStateChange: (ev: { data: number; target: LiveYTPlayer }) => {
            if (ev.data === playingCode && !jumpedOnce) {
              const dur = ev.target.getDuration?.() ?? 0;
              if (dur > 5) {
                ev.target.seekTo?.(dur, true);
                jumpedOnce = true;
              }
            }
          },
        },
      });
      playerRef.current = player;
    });

  
  useEffect(() => {
    const silence = () => {
      const p = playerRef.current as {
        mute?: () => void;
        pauseVideo?: () => void;
        stopVideo?: () => void;
      } | null;
      p?.mute?.();
      p?.pauseVideo?.();
    };
    const onVis = () => {
      if (document.hidden) silence();
    };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("pagehide", silence);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pagehide", silence);
      silence();
    };
  }, []);

  return () => {
      cancelled = true;
      if (retryTimer) window.clearInterval(retryTimer);
      try { playerRef.current?.destroy?.(); } catch {}
      playerRef.current = null;
    };
  }, [active?.youtube_id]);

  useEffect(() => {
    const onFsChange = () => {
      const doc = document as Document & { webkitFullscreenElement?: Element | null };
      const activeEl = document.fullscreenElement || doc.webkitFullscreenElement || null;
      setIsFullscreen(activeEl === containerRef.current);
    };
    document.addEventListener("fullscreenchange", onFsChange);
    document.addEventListener("webkitfullscreenchange", onFsChange);
    return () => {
      document.removeEventListener("fullscreenchange", onFsChange);
      document.removeEventListener("webkitfullscreenchange", onFsChange);
    };
  }, []);

  if (!active) return null;

  const toggleMute = () => {
    const p = playerRef.current;
    if (!p) return;
    if (muted) {
      p.unMute?.();
      p.playVideo?.();
      setMuted(false);
    } else {
      p.mute?.();
      setMuted(true);
    }
  };

  const toggleFullscreen = async () => {
    const el = containerRef.current as (HTMLDivElement & {
      webkitRequestFullscreen?: () => Promise<void> | void;
    }) | null;
    const doc = document as Document & {
      webkitFullscreenElement?: Element | null;
      webkitExitFullscreen?: () => Promise<void> | void;
    };
    if (!el) return;

    try {
      const isFs = Boolean(document.fullscreenElement || doc.webkitFullscreenElement);
      if (isFs) {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else if (doc.webkitExitFullscreen) {
          await doc.webkitExitFullscreen();
        }
      } else if (el.requestFullscreen) {
        await el.requestFullscreen();
      } else if (el.webkitRequestFullscreen) {
        await el.webkitRequestFullscreen();
      }
    } catch {
      // Ignore rejected fullscreen requests (e.g., restricted embed/browser policy)
    }
  };

  return (
    <div ref={containerRef} className="relative w-full h-full bg-black flex flex-col">
      <div className="flex items-center justify-between gap-2 px-3 py-1.5 bg-zinc-950/90 border-b border-zinc-800 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          <span className="px-2 py-0.5 rounded bg-red-600 text-white text-[10px] font-bold uppercase tracking-wider">
            Live
          </span>
          <span className="font-semibold text-white truncate">
            {active.title || channelName}
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => jumpToEdge(playerRef.current)}
            className="px-2 py-0.5 rounded bg-emerald-600 text-black font-bold text-[11px] hover:bg-emerald-500"
          >
            Jump to Live
          </button>
          <button
            type="button"
            onClick={toggleMute}
            className="px-2 py-0.5 rounded bg-zinc-800 text-zinc-100 text-[11px] hover:bg-zinc-700"
          >
            {muted ? "Unmute" : "Mute"}
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            className="px-2 py-0.5 rounded bg-zinc-800 text-zinc-100 text-[11px] hover:bg-zinc-700"
          >
            {isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
          </button>
        </div>
      </div>

      <div ref={hostRef} className="w-full flex-1 min-h-0" />

      {streams.length > 1 && (
        <div className="flex gap-1.5 overflow-x-auto px-2.5 py-1.5 bg-zinc-950 border-t border-zinc-800">
          {streams.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSelectedIdx(i)}
              className={`px-2.5 py-1 rounded text-[11px] whitespace-nowrap ${
                i === selectedIdx
                  ? "bg-red-600 text-white font-bold"
                  : "bg-zinc-900 text-zinc-300 border border-zinc-800"
              }`}
            >
              {s.title || `Live ${i + 1}`}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
