import { Capacitor } from "@capacitor/core";
import { Haptics, NotificationType } from "@capacitor/haptics";

let enabled = true;
export const setHaptics = (on: boolean): void => { enabled = on; };

/** Taptic feedback in the iOS app, vibration on Android browsers, silent elsewhere. */
export function buzz(kind: "hit" | "miss"): void {
  if (!enabled) return;
  if (Capacitor.isNativePlatform()) void Haptics.notification({ type: kind === "hit" ? NotificationType.Success : NotificationType.Warning }).catch(() => {});
  else if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate(kind === "hit" ? [30, 40, 60] : 40);
}
