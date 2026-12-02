import OneSignal from "react-onesignal";

const APP_ID = "01595039-d840-4721-b8bf-96b3e36e7399";

let initPromise = null;

/**
 * Start OneSignal once and hand back the same promise to everyone who asks.
 *
 * Both the page-level initializer and the "Allow Notifications" button need
 * OneSignal to be ready. Starting it from one place and waiting on this
 * promise means a click can never reach OneSignal before it has finished
 * starting (which is what made the button do nothing).
 */
export function initOneSignal() {
  if (typeof window === "undefined") return Promise.resolve(null);

  if (!initPromise) {
    initPromise = OneSignal.init({
      appId: APP_ID,
      notifyButton: {
        enable: true,
        size: "medium",
        theme: "default",
        position: "bottom-right",
      },
      allowLocalhostAsSecureOrigin: true,
      // One service worker for the whole site (see public/sw.js). Two workers
      // on the same scope replace each other, which breaks push.
      //
      // OneSignal ignores serviceWorkerPath/serviceWorkerParam and uses the
      // worker name saved in the OneSignal dashboard (OneSignalSDKWorker.js)
      // unless this flag is on. Without it, OneSignal and our own sw.js kept
      // replacing each other on every page load.
      serviceWorkerOverrideForTypical: true,
      serviceWorkerPath: "sw.js",
      serviceWorkerParam: { scope: "/" },
    })
      .then(() => OneSignal)
      .catch((error) => {
        // Keep the failed promise so every caller fails straight away with
        // the same error. Calling OneSignal.init() a second time only throws
        // "SDK already initialized", so a retry here could never recover; a
        // page reload is the real retry.
        throw error;
      });
  }

  return initPromise;
}

export { OneSignal };
