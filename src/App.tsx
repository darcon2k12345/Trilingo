import React from "react";
import { App as MobileApp } from "../mobile/src/App";

/**
 * Google AI Studio & Mobile Web entry shell.
 * Renders edge-to-edge on phones and centers cleanly inside a crisp
 * mobile frame when viewed on wide desktop monitors.
 */
export default function App() {
  return (
    <div className="h-full w-full bg-slate-100 sm:flex sm:items-center sm:justify-center sm:p-4">
      <div className="h-full w-full sm:max-w-[430px] sm:max-h-[880px] sm:rounded-[34px] sm:border-[6px] sm:border-neutral-800 sm:shadow-2xl bg-slate-50 overflow-hidden relative transform">
        <MobileApp />
      </div>
    </div>
  );
}
