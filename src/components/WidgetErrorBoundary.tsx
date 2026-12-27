"use client";

import React from "react";

type Props = {
  children: React.ReactNode;
  fallbackLabel?: string;
};

type State = {
  hasError: boolean;
  message: string | null;
};

export default class WidgetErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, message: null };
  }

  static getDerivedStateFromError(error: unknown): State {
    const message =
      error instanceof Error ? error.message : typeof error === "string" ? error : null;
    return { hasError: true, message };
  }

  componentDidCatch(error: unknown, info: React.ErrorInfo) {
    console.error("WidgetErrorBoundary caught:", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="rounded-xl border border-zinc-800 bg-black p-4 text-sm text-zinc-300 space-y-2">
          <p>{this.props.fallbackLabel ?? "Player temporarily unavailable."}</p>
          {this.state.message && (
            <p className="font-mono text-xs text-amber-300/90 break-all">
              {this.state.message}
            </p>
          )}
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, message: null })}
            className="rounded bg-zinc-800 px-3 py-1 text-xs font-semibold text-white"
          >
            Retry Player
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
