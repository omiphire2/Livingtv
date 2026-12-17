import Link from "next/link";

const CATEGORIES = [
  { label: "News & Civic", href: "/?category=news" },
  { label: "Education & Science", href: "/?category=education" },
  { label: "Culture & Originals", href: "/?category=culture" },
  { label: "Music & Youth", href: "/?category=music" },
];

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-zinc-800 bg-zinc-950 text-zinc-300">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="min-w-0">
            <Link
              href="/"
              className="inline-block text-lg font-bold tracking-tight text-white hover:text-zinc-200"
            >
              LivingTV
            </Link>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">
              24/7 live IPTV and creator streaming at{" "}
              <span className="text-zinc-200">livingtelevision.ng</span>. Built
              around open, public, and rights-cleared broadcasts.
            </p>
          </div>

          <div className="min-w-0">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Navigation
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  Live Channels
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Contact &amp; Support
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-white transition-colors">
                  Admin Console
                </Link>
              </li>
            </ul>
          </div>

          <div className="min-w-0">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Categories
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              {CATEGORIES.map((cat) => (
                <li key={cat.href}>
                  <Link
                    href={cat.href}
                    className="hover:text-white transition-colors"
                  >
                    {cat.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="min-w-0">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Legal &amp; Compliance
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link
                  href="/privacy"
                  className="hover:text-white transition-colors"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-white transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <a
                  href="/ads.txt"
                  className="hover:text-white transition-colors"
                >
                  ads.txt
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-3 border-t border-zinc-800/80 pt-6 text-xs text-zinc-400 sm:flex-row sm:items-center">
          <p className="break-words">
            &copy; 2026 LivingTV (livingtelevision.ng). All
            rights reserved.
          </p>
          <p className="font-medium text-zinc-300">Chingo — Creator of LivingTV</p>
        </div>
      </div>
    </footer>
  );
}
