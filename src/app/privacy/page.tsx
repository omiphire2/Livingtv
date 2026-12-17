import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy | LivingTV",
  description:
    "How LivingTV handles authentication, profiles, cookies, analytics, third-party streams, and Google AdSense.",
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 text-zinc-200 sm:px-6 lg:px-8">
      <div className="mb-8 border-b border-zinc-800 pb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
          Legal Documentation
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-white">
          Privacy Policy
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          Effective for livingtelevision.ng &bull; Last updated: December 2026
        </p>
      </div>

      <div className="space-y-8 text-sm leading-7 text-zinc-300">
        <section>
          <h2 className="text-lg font-semibold text-white">
            1. Account &amp; Profile Data
          </h2>
          <p className="mt-2">
            When you sign in to LivingTV (including via Google OAuth),
            authentication and user profile records are managed through
            Supabase. Depending on how you use the platform, we may store your
            email address, display name, role permissions, channel preferences,
            and streamer or payout details needed to operate your account.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-white">
            2. Cookies, Local Storage &amp; Analytics
          </h2>
          <p className="mt-2">
            LivingTV uses browser cookies, session storage, and local storage to
            keep you signed in, remember selected channels or volume/playback
            settings, and measure site performance and traffic. Clearing browser
            storage or blocking cookies may sign you out or reset playback
            preferences.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-white">
            3. Advertising &amp; Google AdSense
          </h2>
          <p className="mt-2">
            LivingTV uses Google AdSense (Publisher ID{" "}
            <code className="rounded bg-zinc-900 px-1.5 py-0.5 text-xs text-zinc-100">
              ca-pub-1698020902052743
            </code>
            ) and third-party advertising partners to serve ads. Third-party
            vendors, including Google, may use cookies or similar technologies to
            serve ads based on a user&apos;s prior visits to LivingTV or other
            websites.
          </p>
          <p className="mt-2">
            You can manage ad personalization preferences in{" "}
            <a
              href="https://adssettings.google.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-400 underline hover:text-emerald-300"
            >
              Google Ads Settings
            </a>{" "}
            or learn more about how Google uses data at{" "}
            <a
              href="https://policies.google.com/technologies/partner-sites"
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-400 underline hover:text-emerald-300"
            >
              Google Partner Sites Privacy &amp; Terms
            </a>
            .
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-white">
            4. Live IPTV Streams &amp; Third-Party Services
          </h2>
          <p className="mt-2">
            Playing live HLS/RTMP/playlist streams or embedded media connects your
            device to the stream host or content delivery network providing that
            feed. Those external endpoints may receive standard network
            information such as your IP address and user agent when loading
            video segments.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-white">
            5. Contact &amp; Data Requests
          </h2>
          <p className="mt-2">
            For questions about your account data or privacy requests, visit our{" "}
            <Link
              href="/contact"
              className="text-emerald-400 underline hover:text-emerald-300"
            >
              Contact page
            </Link>
            .
          </p>
        </section>
      </div>
    </main>
  );
}
