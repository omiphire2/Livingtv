import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service | LivingTV",
  description:
    "IPTV channel listing rules, copyright compliance, stream disputes, and creator/ad payouts on LivingTV.",
};

export default function TermsPage() {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 text-zinc-200 sm:px-6 lg:px-8">
      <div className="mb-8 border-b border-zinc-800 pb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
          Platform Rules
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-white">
          Terms of Service &amp; IPTV Rules
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          Applies to all viewers, creators, and broadcasters on
          livingtelevision.ng
        </p>
      </div>

      <div className="space-y-8 text-sm leading-7 text-zinc-300">
        <section>
          <h2 className="text-lg font-semibold text-white">
            1. Channel Listings &amp; Rights Compliance
          </h2>
          <p className="mt-2">
            Every channel, playlist entry, or live stream listed on LivingTV
            must either be openly cleared for public distribution (such as
            public/civic channels, open educational feeds, or Creative Commons
            media) or submitted with valid rights/permission from the rights
            holder.
          </p>
          <p className="mt-2">
            Unauthorized restreams of commercial sports leagues, pay-TV
            channels, copyrighted movies/series, or unverified third-party
            home-video feeds are not permitted.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-white">
            2. Broadcaster Responsibilities &amp; Stream Availability
          </h2>
          <p className="mt-2">
            Creators and channel operators are solely responsible for the
            legality, accuracy, and uptime of their stream URLs, schedules, and
            metadata. Administrators may reorder channel numbers, pause feeds, or
            remove channels that violate platform rules or fail health checks.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-white">
            3. Copyright Notices &amp; Stream Disputes
          </h2>
          <p className="mt-2">
            Rights holders or users may report infringing streams, broken feeds,
            or role/account disputes through the{" "}
            <Link
              href="/contact"
              className="text-emerald-400 underline hover:text-emerald-300"
            >
              Contact page
            </Link>
            . Reported streams may be temporarily disabled while reviewed, and
            repeat infringers may have streaming or monetization privileges
            revoked.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-white">
            4. Monetization, Balances &amp; Payouts
          </h2>
          <p className="mt-2">
            Where ad revenue sharing or creator balances apply, earnings depend
            on valid, non-fraudulent viewer engagement, verified account status,
            and applicable payment processor or platform rules. Invalid traffic,
            artificial views/clicks, or policy violations can delay or forfeit
            payout eligibility.
          </p>
        </section>
      </div>
    </main>
  );
}
