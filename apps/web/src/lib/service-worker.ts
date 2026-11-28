/**
 * The service worker's address. Production builds add ?cache=1, which turns on
 * offline caching inside the worker; development leaves it off so it never
 * serves stale files. Everything that registers the worker must use this one
 * address, or the browser treats it as a different script and swaps them.
 */
export const SW_URL = process.env.NODE_ENV === "production" ? "/sw.js?cache=1" : "/sw.js";

/** Tells the worker to forget saved pages (used on sign-out, for shared devices). */
export function clearSavedPages() {
  try {
    navigator.serviceWorker?.controller?.postMessage("dovie-clear-pages");
  } catch {
    // No worker, nothing saved.
  }
}

/** True where this device can show Dovie's notifications at all. */
export function canNotify() {
  return typeof window !== "undefined" && "Notification" in window && "serviceWorker" in navigator;
}

/**
 * Shows a notification through the service worker. Android Chrome (and so the
 * Google Play app) refuses `new Notification()` with "Illegal constructor";
 * the worker's showNotification works everywhere notifications do.
 * Never throws: a reminder that can't show is skipped.
 */
export async function showNotification(title: string, options: NotificationOptions & { data?: unknown }) {
  if (!canNotify() || Notification.permission !== "granted") return;
  try {
    const reg = (await navigator.serviceWorker.getRegistration("/sw.js")) ?? (await navigator.serviceWorker.register(SW_URL));
    await navigator.serviceWorker.ready;
    await reg.showNotification(title, options);
  } catch {
    try {
      new Notification(title, options);
    } catch {
      // No way to show it here.
    }
  }
}
