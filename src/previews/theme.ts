// Mirrors Zensical's light/dark palette onto the kit theme classes that live
// on <html>. Shadow roots and body portals inherit kit's CSS custom properties
// from <html>; the classes must not live inside a shadow root.

const HIGH_CONTRAST_QUERY = "(prefers-contrast: more)";

function docsColorScheme(): string | null {
  return (
    document.body?.getAttribute("data-md-color-scheme") ??
    document.documentElement.getAttribute("data-md-color-scheme")
  );
}

/** Apply Zensical's current scheme to kit's root classes. */
export function syncDocsTheme(): void {
  const root = document.documentElement;
  const dark = docsColorScheme() === "slate";
  root.classList.toggle("dark", dark);
  const highContrast =
    typeof window.matchMedia === "function" && window.matchMedia(HIGH_CONTRAST_QUERY).matches;
  root.classList.toggle("high-contrast", highContrast);
}

/** Observe Zensical palette changes (body[data-md-color-scheme]) and the OS
 * contrast preference; returns a cleanup function. */
export function observeDocsTheme(): () => void {
  syncDocsTheme();
  let scheduled = false;
  const schedule = () => {
    if (scheduled) return;
    scheduled = true;
    queueMicrotask(() => {
      scheduled = false;
      syncDocsTheme();
    });
  };
  const observer = new MutationObserver(schedule);
  observer.observe(document.body, {
    attributes: true,
    attributeFilter: ["data-md-color-scheme"],
  });
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-md-color-scheme"],
  });
  const media =
    typeof window.matchMedia === "function" ? window.matchMedia(HIGH_CONTRAST_QUERY) : null;
  media?.addEventListener("change", schedule);
  return () => {
    observer.disconnect();
    media?.removeEventListener("change", schedule);
  };
}
