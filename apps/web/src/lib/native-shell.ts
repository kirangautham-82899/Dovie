"use client";

import { useSyncExternalStore } from "react";

// Dovie's store apps load this same site:
//  - Android (Google Play) is a Trusted Web Activity: real Chrome, so it
//    behaves like the installed web app (display-mode: standalone).
//  - iOS (App Store) is a Capacitor WebView shell (apps/ios). It adds
//    "DovieApp-iOS" to its user agent (apps/ios/capacitor.config.json).
// See docs/app-stores.md.

export type Shell = "web" | "android-app" | "ios-app";

function detect(): Shell {
  if (typeof navigator === "undefined") return "web";
  if (navigator.userAgent.includes("DovieApp-iOS")) return "ios-app";
  // A TWA opens with an android-app:// referrer on its first page; remember it
  // for the rest of the visit.
  try {
    if (document.referrer.startsWith("android-app://")) sessionStorage.setItem("dovie-shell", "android-app");
    if (sessionStorage.getItem("dovie-shell") === "android-app") return "android-app";
  } catch {
    // Storage blocked: treat it as the web.
  }
  return "web";
}

const subscribe = () => () => {};

/** Which wrapper Dovie is running in. Always "web" during server rendering. */
export function useShell(): Shell {
  return useSyncExternalStore(subscribe, detect, () => "web");
}

/** The non-hook version, for event handlers. */
export const currentShell = detect;
