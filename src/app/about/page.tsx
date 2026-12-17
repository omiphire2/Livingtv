import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About Us | LivingTV",
  description:
    "Learn about LivingTV (livingtelevision.ng), its 24/7 IPTV lineup, and its creator Chingo.",
};

export default function AboutPage() {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 text-zinc-200 sm:px-6 lg:px-8">
      <div className="mb-8 border-b border-zinc-800 pb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
          Platform Overview
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-white">
          About LivingTV
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          Created by <span className="font-medium text-zinc-200">Chingo</span>{" "}
          &bull; Domain: <span className="text-zinc-200">livingtelevision.ng</span>
        </p>
      </div>

      <div className="space-y-6 text-sm leading-7 text-zinc-300">
        <p>
          LivingTV is a web-based 24/7 IPTV and live streaming platform built
          for fast channel switching, organized categories, and transparent
          stream management.
        </p>
        <p>
          Our focus is keeping live television accessible and sustainable while
          respecting copyright boundaries—prioritizing public/educational
          broadcasts, open media, and creator-submitted streams with proper
          permissions.
        </p>

        <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
          <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-4">
            <h2 className="font-semibold text-white">Creator &amp; Maintainer</h2>
            <p className="mt-1 text-zinc-400">
              Developed and maintained by Chingo for livingtelevision.ng.
            </p>
          </div>
          <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-4">
            <h2 className="font-semibold text-white">Need Help or Reporting?</h2>
            <p className="mt-1 text-zinc-400">
              Reach out directly via our{" "}
              <Link
                href="/contact"
                className="text-emerald-400 underline hover:text-emerald-300"
              >
                Contact page
              </Link>
              .
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
