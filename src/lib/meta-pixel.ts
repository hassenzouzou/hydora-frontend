type FbqArgs = [command: string, ...args: unknown[]];

type FbqFn = {
  (...args: FbqArgs): void;
  callMethod?: (...args: FbqArgs) => void;
  queue?: FbqArgs[];
  loaded?: boolean;
  version?: string;
  push?: FbqFn;
};

declare global {
  interface Window {
    fbq?: FbqFn;
    _fbq?: FbqFn;
    __metaPixelInitialized?: boolean;
  }
}

const PIXEL_ID = import.meta.env.VITE_META_PIXEL_ID as string | undefined;

export function initMetaPixel(): void {
  if (typeof window === "undefined" || !PIXEL_ID) return;
  if (window.__metaPixelInitialized) return;
  window.__metaPixelInitialized = true;

  const fbq = function (...args: FbqArgs) {
    if (fbq.callMethod) {
      fbq.callMethod(...args);
    } else {
      fbq.queue?.push(args);
    }
  } as FbqFn;

  fbq.queue = [];
  fbq.loaded = true;
  fbq.version = "2.0";
  fbq.push = fbq;

  window.fbq = fbq;
  if (!window._fbq) window._fbq = fbq;

  const script = document.createElement("script");
  script.async = true;
  script.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(script);

  fbq("init", PIXEL_ID);
}

export function track(event: string, data?: Record<string, unknown>, eventId?: string): boolean {
  if (typeof window === "undefined" || !PIXEL_ID) return false;
  if (!window.fbq) initMetaPixel();
  if (!window.fbq) return false;

  if (eventId) {
    window.fbq("track", event, data ?? {}, { eventID: eventId });
  } else {
    window.fbq("track", event, data ?? {});
  }
  return true;
}
