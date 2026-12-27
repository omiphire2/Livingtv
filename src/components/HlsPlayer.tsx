"use client";
import { AdItem } from "@/lib/types";

import React, { useEffect, useState, useRef } from "react";
import Hls from "hls.js";

interface HlsPlayerProps {
  streamUrl: string;
  posterUrl?: string | null;
  channelId?: string;
  viewerId?: string;
  onLogImpression?: (ad: AdItem, channelId: string) => void | Promise<void>;
  interstitialAds?: AdItem[];
  bottomBannerAds?: AdItem[];
  pauseAds?: AdItem[];
}

export default function HlsPlayer({ streamUrl, posterUrl }: HlsPlayerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const playerBoxRef = useRef<HTMLDivElement | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [pseudoFullscreen, setPseudoFullscreen] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !streamUrl) return;

    let cancelled = false;
    let hls: Hls | null = null;

    const handleVideoError = () => {
      if (video.error?.code === MediaError.MEDIA_ERR_ABORTED) {
        return;
      }
    };

    const handleLoadedMetadata = () => {
      if (!cancelled) {
        video.play().catch(() => {
          // Ignore autoplay or abort rejections
        });
      }
    };

    video.addEventListener("error", handleVideoError);

    if (Hls.isSupported()) {
      hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
        backBufferLength: 30,
      });

      hls.attachMedia(video);

      hls.on(Hls.Events.MEDIA_ATTACHED, () => {
        if (!cancelled && hls) {
          hls.loadSource(streamUrl);
        }
      });

      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        if (!cancelled) {
          video.play().catch(() => {
            // Autoplay with sound may be blocked until user interaction
          });
        }
      });

      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (cancelled) return;
        const details = String(data?.details || "");
        if (details.toLowerCase().includes("abort")) {
          return;
        }
        if (data.fatal && hls) {
          if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
            try {
              hls.startLoad();
            } catch {
              // Ignore abort during restart
            }
          } else if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
            try {
              hls.recoverMediaError();
            } catch {
              // Ignore abort during recovery
            }
          } else {
            try {
              hls.destroy();
              hls = null;
            } catch {
              // Ignore cleanup errors
            }
          }
        }
      });
    } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = streamUrl;
      video.addEventListener("loadedmetadata", handleLoadedMetadata);
    }

  
  useEffect(() => {
    const syncFs = () => {
      const doc = document as Document & { webkitFullscreenElement?: Element | null };
      const active = document.fullscreenElement || doc.webkitFullscreenElement || null;
      setIsFullscreen(active === playerBoxRef.current);
      if (active) setPseudoFullscreen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPseudoFullscreen(false);
    };
    document.addEventListener("fullscreenchange", syncFs);
    document.addEventListener("webkitfullscreenchange", syncFs);
    window.addEventListener("keydown", onKey);
  

  useEffect(() => {
    const stopAudio = () => {
      const v = videoRef.current;
      if (!v) return;
      v.muted = true;
      v.pause();
    };
    const onVis = () => {
      if (document.hidden) stopAudio();
    };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("pagehide", stopAudio);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pagehide", stopAudio);
      stopAudio();
    };
  }, []);

  return () => {
      document.removeEventListener("fullscreenchange", syncFs);
      document.removeEventListener("webkitfullscreenchange", syncFs);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const toggleFullscreen = async () => {
    const box = playerBoxRef.current as (HTMLDivElement & {
      webkitRequestFullscreen?: () => Promise<void> | void;
    }) | null;
    const vid = videoRef.current as (HTMLVideoElement & {
      webkitEnterFullscreen?: () => void;
    }) | null;
    const doc = document as Document & {
      webkitFullscreenElement?: Element | null;
      webkitExitFullscreen?: () => Promise<void> | void;
    };

    const nativeActive = Boolean(document.fullscreenElement || doc.webkitFullscreenElement);
    if (nativeActive) {
      try {
        if (document.exitFullscreen) await document.exitFullscreen();
        else if (doc.webkitExitFullscreen) await doc.webkitExitFullscreen();
      } catch {}
      setIsFullscreen(false);
      setPseudoFullscreen(false);
      return;
    }

    if (pseudoFullscreen) {
      setPseudoFullscreen(false);
      return;
    }

    if (box?.requestFullscreen) {
      try {
        await box.requestFullscreen();
        return;
      } catch {}
    }
    if (box?.webkitRequestFullscreen) {
      try {
        await box.webkitRequestFullscreen();
        return;
      } catch {}
    }
    if (vid?.webkitEnterFullscreen) {
      try {
        vid.webkitEnterFullscreen();
        return;
      } catch {}
    }
    setPseudoFullscreen(true);
  };

  return () => {
      cancelled = true;
      video.removeEventListener("error", handleVideoError);
      video.removeEventListener("loadedmetadata", handleLoadedMetadata);

      try {
        video.pause();
      } catch {
        // Ignore pause errors during unmount
      }

      if (hls) {
        const instance = hls;
        hls = null;
        try {
          instance.off(Hls.Events.ERROR);
          instance.stopLoad();
          instance.detachMedia();
          instance.destroy();
        } catch {
          // Safe teardown when aborting an in-flight media fetch
        }
      } else if (video.getAttribute("src")) {
        try {
          video.removeAttribute("src");
          video.load();
        } catch {
          // Ignore src reset abort
        }
      }
    };
  }, [streamUrl]);

  return (
    <video
      ref={videoRef}
      poster={posterUrl || undefined}
      controls
      playsInline
      className="w-full h-full object-contain bg-black"
    />
  );
}
