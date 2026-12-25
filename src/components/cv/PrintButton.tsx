"use client";

export function PrintButton() {
  return (
    <button
      onClick={() => window.print()}
      className="rounded-full border border-line px-4 py-2 transition-colors hover:border-fg"
    >
      Print
    </button>
  );
}
