"use client";

import React, { useEffect, useRef } from "react";
import { AdItem } from "@/lib/types";
import { ExternalLink } from "lucide-react";

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, unknown>>;
  }
}

interface AdCodeSlotProps {
  ad: AdItem;
  height?: number;
  fullScreen?: boolean;
  onInteract?: () => void;
}

function isVideoUrl(url: string, kind?: string | null): boolean {
  if (kind === "video") return true;
  if (kind === "image") return false;
  return /\.(mp4|webm|ogg|mov)(\?|$)/i.test(url);
}

function isAdSenseSnippet(code: string): boolean {
  return /adsbygoogle/i.test(code);
}

function sanitizeAdSenseHtml(code: string): string {
  // Strip inline <script> tags so we only render the <ins class="adsbygoogle"> element in DOM
  // and trigger window.adsbygoogle.push({}) cleanly after mount.
  return code.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "").trim();
}

function buildSrcDoc(ad: AdItem): string {
  const snippet =
    ad.ad_code && ad.ad_code.trim().length > 0
      ? ad.ad_code
      : `<div style="color:#a1a1aa;font-family:sans-serif;font-size:13px;">Empty Ad Slot</div>`;

  return `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <style>
      html, body {
        margin: 0;
        padding: 0;
        width: 100%;
        height: 100%;
        background: transparent;
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        color: #ffffff;
        font-family: system-ui, -apple-system, sans-serif;
      }
      * { box-sizing: border-box; max-width: 100%; }
    </style>
  </head>
  <body>${snippet}</body>
</html>`;
}

function AdSenseSlot({
  ad,
  height = 90,
  fullScreen = false,
  onInteract,
}: AdCodeSlotProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pushedRef = useRef(false);
  const rawCode = ad.ad_code || "";
  const cleanInsHtml = sanitizeAdSenseHtml(rawCode);

  useEffect(() => {
    pushedRef.current = false;
  }, [ad.id, rawCode]);

  useEffect(() => {
    if (pushedRef.current || !cleanInsHtml) return;

    const tryPush = () => {
      if (pushedRef.current) return;
      try {
        window.adsbygoogle = window.adsbygoogle || [];
        window.adsbygoogle.push({});
        pushedRef.current = true;
      } catch {
        // Retry once adsbygoogle script finishes loading
      }
    };

    tryPush();
    const retryTimer = window.setTimeout(tryPush, 800);
    return () => window.clearTimeout(retryTimer);
  }, [cleanInsHtml]);

  return (
    <div
      ref={containerRef}
      onClick={() => onInteract?.()}
      className={
        fullScreen
          ? "w-full h-full flex items-center justify-center overflow-hidden"
          : "w-full overflow-hidden flex items-center justify-center"
      }
      style={fullScreen ? undefined : { minHeight: `${height}px` }}
    >
      {cleanInsHtml ? (
        <div
          className="w-full flex items-center justify-center"
          dangerouslySetInnerHTML={{ __html: cleanInsHtml }}
        />
      ) : (
        <div className="text-zinc-400 text-xs">Empty AdSense Slot</div>
      )}
    </div>
  );
}

export default function AdCodeSlot({
  ad,
  height = 90,
  fullScreen = false,
  onInteract,
}: AdCodeSlotProps) {
  const handleClick = () => {
    onInteract?.();
    if (ad.click_through_url) {
      window.open(ad.click_through_url, "_blank", "noopener,noreferrer");
    }
  };

  // Personal picture or video ad
  if (ad.media_url && ad.media_url.trim().length > 0) {
    const isVid = isVideoUrl(ad.media_url, ad.media_kind);

    if (isVid) {
      return (
        <div
          onClick={handleClick}
          className={`relative w-full overflow-hidden rounded-lg bg-black flex items-center justify-center ${
            fullScreen ? "h-full" : ""
          } ${ad.click_through_url ? "cursor-pointer" : ""}`}
          style={fullScreen ? undefined : { height: `${height}px` }}
        >
          <video
            src={ad.media_url}
            autoPlay
            muted
            loop
            playsInline
            controls={fullScreen}
            className="w-full h-full object-contain"
          />
          {ad.click_through_url && !fullScreen && (
            <span className="absolute bottom-1.5 right-2 text-[10px] bg-black/75 text-emerald-300 px-2 py-0.5 rounded inline-flex items-center gap-1">
              Visit <ExternalLink className="w-2.5 h-2.5" />
            </span>
          )}
        </div>
      );
    }

    return (
      <div
        onClick={handleClick}
        className={`relative w-full overflow-hidden rounded-lg bg-zinc-950 flex items-center justify-center ${
          fullScreen ? "h-full" : ""
        } ${ad.click_through_url ? "cursor-pointer" : ""}`}
        style={fullScreen ? undefined : { height: `${height}px` }}
      >
        <img
          src={ad.media_url}
          alt={ad.title}
          className="w-full h-full object-contain"
        />
        {ad.click_through_url && !fullScreen && (
          <span className="absolute bottom-1.5 right-2 text-[10px] bg-black/75 text-emerald-300 px-2 py-0.5 rounded inline-flex items-center gap-1">
            Visit <ExternalLink className="w-2.5 h-2.5" />
          </span>
        )}
      </div>
    );
  }

  // Google AdSense unit rendered directly in the main DOM
  if (ad.ad_code && isAdSenseSnippet(ad.ad_code)) {
    return (
      <AdSenseSlot
        ad={ad}
        height={height}
        fullScreen={fullScreen}
        onInteract={onInteract}
      />
    );
  }

  // Raw HTML/script/iframe ad code for non-AdSense slots
  return (
    <div
      onClick={() => onInteract?.()}
      className={
        fullScreen
          ? "w-full h-full flex items-center justify-center"
          : "w-full overflow-hidden"
      }
    >
      <iframe
        title={ad.title}
        srcDoc={buildSrcDoc(ad)}
        sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms"
        style={
          fullScreen
            ? { width: "100%", height: "100%", border: "none" }
            : { width: "100%", height: `${height}px`, border: "none" }
        }
      />
    </div>
  );
}
