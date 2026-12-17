"use client";

import { useState, type FormEvent } from "react";

const SUPPORT_EMAIL = "support@livingtelevision.ng";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [topic, setTopic] = useState("General Support");
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);

  function handleCopyEmail() {
    navigator.clipboard?.writeText(SUPPORT_EMAIL).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const subject = encodeURIComponent(`[LivingTV - ${topic}] ${name || "Visitor"}`);
    const body = encodeURIComponent(
      `Name: ${name || "Anonymous"}
Topic: ${topic}

${message}`
    );
    window.location.href = `mailto:${SUPPORT_EMAIL}?subject=${subject}&body=${body}`;
  }

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 text-zinc-200 sm:px-6 lg:px-8">
      <div className="mb-8 border-b border-zinc-800 pb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
          Get In Touch
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-white">
          Contact LivingTV
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          Questions, stream submissions, copyright notices, or feedback for
          livingtelevision.ng (Created by Chingo).
        </p>
      </div>

      <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-zinc-800 bg-zinc-900/60 p-4 text-sm">
        <div>
          <span className="text-zinc-400">Direct Contact: </span>
          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            className="font-medium text-emerald-400 hover:underline"
          >
            {SUPPORT_EMAIL}
          </a>
        </div>
        <button
          type="button"
          onClick={handleCopyEmail}
          className="rounded border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-700"
        >
          {copied ? "Copied!" : "Copy Email"}
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label
            htmlFor="contact-name"
            className="block text-sm font-medium text-zinc-200"
          >
            Your Name
          </label>
          <input
            id="contact-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your name"
            className="mt-1.5 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="contact-topic"
            className="block text-sm font-medium text-zinc-200"
          >
            Topic
          </label>
          <select
            id="contact-topic"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
          >
            <option value="General Support">General Support</option>
            <option value="Stream / Channel Submission">
              Stream / Channel Submission
            </option>
            <option value="Copyright / Takedown Request">
              Copyright / Takedown Request
            </option>
            <option value="Monetization & Payouts">
              Monetization &amp; Payouts
            </option>
          </select>
        </div>

        <div>
          <label
            htmlFor="contact-message"
            className="block text-sm font-medium text-zinc-200"
          >
            Message
          </label>
          <textarea
            id="contact-message"
            rows={5}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Include channel details, stream URL, or issue description..."
            className="mt-1.5 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          className="rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-emerald-400 transition-colors"
        >
          Send Message
        </button>
      </form>
    </main>
  );
}
