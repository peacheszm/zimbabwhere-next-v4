"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { IconBrandGooglePlay, IconShare2, IconX } from "@tabler/icons-react";

export const PLAY_STORE_URL =
  "https://play.google.com/store/apps/details?id=com.zimbabwhere2026.twa";

const CLOSED_KEY = "app_banner_closed_at";
const IN_APP_KEY = "app_banner_in_app";
// Once closed (or the Play link is used), stay away for two weeks
const HIDE_FOR_MS = 14 * 24 * 60 * 60 * 1000;
// Let the page settle first so the banner doesn't flash in during load
const SHOW_AFTER_MS = 1500;

// True inside the Android app or a copy installed to the home screen, where
// asking people to get the app makes no sense
function isInsideApp() {
  try {
    // The Android app opens the site with an android-app:// referrer, but
    // only on its first page, so remember it for the rest of the visit
    if (
      document.referrer.startsWith("android-app://") ||
      new URLSearchParams(window.location.search).get("source") === "pwa"
    ) {
      window.sessionStorage.setItem(IN_APP_KEY, "1");
    }
    if (window.sessionStorage.getItem(IN_APP_KEY) === "1") return true;
  } catch {
    // Storage blocked: fall through to the display mode check
  }

  return (
    window.matchMedia?.("(display-mode: standalone)").matches ||
    window.navigator.standalone === true
  );
}

// iPhone and iPad. iPadOS reports itself as a Mac, so also check for touch
function isIOS() {
  const { userAgent, platform, maxTouchPoints } = window.navigator;
  return (
    /iPad|iPhone|iPod/.test(userAgent) ||
    (platform === "MacIntel" && maxTouchPoints > 1)
  );
}

function wasClosedRecently() {
  try {
    const closedAt = Number(window.localStorage.getItem(CLOSED_KEY));
    return closedAt > 0 && Date.now() - closedAt < HIDE_FOR_MS;
  } catch {
    return false;
  }
}

/**
 * "Get the app" banner, fixed to the bottom of the screen on every page.
 * Full width on phones, a small card in the bottom-left corner on desktop
 * (clear of the notification bell on the right).
 *
 * Android and desktop get the Google Play link. There is no iPhone app, so
 * iPhones get the Add to Home Screen steps instead; that is also the only way
 * an iPhone can receive the site's push notifications.
 */
export default function AppBanner() {
  // null = hidden, otherwise "ios" or "play"
  const [variant, setVariant] = useState(null);
  const bannerRef = useRef(null);

  useEffect(() => {
    if (isInsideApp() || wasClosedRecently()) return;
    const timer = setTimeout(
      () => setVariant(isIOS() ? "ios" : "play"),
      SHOW_AFTER_MS,
    );
    return () => clearTimeout(timer);
  }, []);

  // While it shows, publish its height so the page (footer links) and the
  // OneSignal bell can be pushed up above it on phones (see _app_banner.scss)
  useEffect(() => {
    const banner = bannerRef.current;
    if (!variant || !banner) return;

    const root = document.documentElement;
    const update = () =>
      root.style.setProperty("--app-banner-height", `${banner.offsetHeight}px`);

    update();
    root.classList.add("has_app_banner");
    const observer =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : null;
    observer?.observe(banner);

    return () => {
      observer?.disconnect();
      root.classList.remove("has_app_banner");
      root.style.removeProperty("--app-banner-height");
    };
  }, [variant]);

  const close = () => {
    setVariant(null);
    try {
      window.localStorage.setItem(CLOSED_KEY, String(Date.now()));
    } catch {
      // It may show again on the next page load, which is fine
    }
  };

  const openPlayStore = () => {
    window.gtag?.("event", "app_banner_click", { destination: "google_play" });
    close();
  };

  if (!variant) return null;

  return (
    <div
      ref={bannerRef}
      className="app_banner"
      role="region"
      aria-label="Get the Zimbabwhere app"
    >
      <Image
        className="app_banner_icon"
        src="/img/icon-192.png"
        alt=""
        width={48}
        height={48}
      />

      <div className="app_banner_text">
        {variant === "ios" ? (
          <>
            <h4>Add Zimbabwhere to your Home Screen</h4>
            <p>
              Tap{" "}
              <IconShare2
                className="app_banner_share"
                size={16}
                aria-label="Share"
              />{" "}
              <strong>Share</strong>, then <strong>Add to Home Screen</strong>.
              It opens like an app and can send you quote notifications.
            </p>
          </>
        ) : (
          <>
            <h4>Get the Zimbabwhere app</h4>
            <p>Free quotes and local businesses, right on your phone.</p>
            <a
              className="app_banner_button"
              href={PLAY_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={openPlayStore}
            >
              <IconBrandGooglePlay size={18} aria-hidden="true" />
              Get it on Google Play
            </a>
          </>
        )}
      </div>

      <button
        type="button"
        className="app_banner_close"
        onClick={close}
        aria-label="Close"
      >
        <IconX size={18} />
      </button>
    </div>
  );
}
