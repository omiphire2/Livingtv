"use client";

import React from "react";

type Props = {
  children: React.ReactNode;
  fallbackLabel?: string;
};

type State = {
  hasError: boolean;
};

export default class WidgetErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    if (process.env.NODE_ENV !== "production") {
      console.error("WidgetErrorBoundary caught:", error);
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="rounded-xl border border-zinc-800 bg-black p-4 text-sm text-zinc-300">
          {this.props.fallbackLabel ?? "Player temporarily unavailable."}
        </div>
      );
    }
    return this.props.children;
  }
}
