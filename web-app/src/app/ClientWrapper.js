"use client";

import { useEffect } from "react";
import { SessionProvider } from "next-auth/react";
import { ModalProvider } from "@/contexts/ModalContext";
import { SearchProvider } from "@/contexts/SearchContext";
import { UserProvider } from "@/contexts/UserContext";

import DoubleUpBar from "@/components/global/DoubleUpBar";
import AppBanner from "@/components/global/AppBanner";
import Navigation from "@/components/global/Navigation";
import Footer from "@/components/global/Footer";
import CreateBusinessReview from "@/components/modals/CreateBusinessReview";
import OneSignalInitializer from "@/components/OneSignalInitializer";

export default function ClientWrapper({ children }) {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    // Only register when this browser has no worker yet. OneSignal registers
    // the same file with its own query string once someone turns on
    // notifications; registering plain "/sw.js" again on every visit replaced
    // that worker each time, so push and the offline cache kept knocking each
    // other out. An existing worker still updates itself from /sw.js.
    const registerWorker = async () => {
      try {
        const existing = await navigator.serviceWorker.getRegistration("/");
        if (existing) return;
        const registration = await navigator.serviceWorker.register("/sw.js");
        console.log(
          "ServiceWorker registration successful with scope: ",
          registration.scope,
        );
      } catch (err) {
        console.log("ServiceWorker registration failed: ", err);
      }
    };

    // The page may already have finished loading by the time this effect
    // runs, in which case a "load" listener would never fire
    if (document.readyState === "complete") {
      registerWorker();
      return;
    }
    window.addEventListener("load", registerWorker, { once: true });
    return () => window.removeEventListener("load", registerWorker);
  }, []);

  return (
    <SessionProvider>
      <OneSignalInitializer />
      <UserProvider>
        <SearchProvider>
          <ModalProvider>
            <DoubleUpBar />
            <Navigation />
            {children}
            <Footer />
            <AppBanner />
            <CreateBusinessReview />
          </ModalProvider>
        </SearchProvider>
      </UserProvider>
    </SessionProvider>
  );
}
