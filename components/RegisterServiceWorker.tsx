"use client";
import { Capacitor } from "@capacitor/core";
import { useEffect } from "react";

/** Offline play for the web version. The iOS app already ships its files. */
export function RegisterServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator && !Capacitor.isNativePlatform()) navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);
  return null;
}
