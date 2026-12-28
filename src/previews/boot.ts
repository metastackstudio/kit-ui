import { mount, unmount } from "svelte";
import { observeDocsTheme } from "./theme";
import type { PreviewScenarioModule, PreviewScenarioRuntimeMeta } from "./types";

interface PreviewState {
  id: string;
  slug: string;
  scenarioName: string;
  host: HTMLElement;
  root: HTMLElement;
  linkReady: Promise<void>;
  observer?: IntersectionObserver;
  instance?: Record<string, unknown>;
  destroyed: boolean;
  mounting: boolean;
}

const scenarioModules = import.meta.glob<PreviewScenarioModule>("./scenarios/*/index.ts");

// The stylesheet is linked both document-wide (tokens, body portals) and
// inside each shadow root (component CSS). Resolve it beside the entry module
// URL so the same build works at /docs/ and at the docs-dev root, without
// making Vite treat the source CSS as a static asset import.
const entryUrl = import.meta.url;
const previewsCssUrl = `${entryUrl.slice(0, entryUrl.lastIndexOf("/") + 1)}previews.css`;

const componentLoaders = new Map<string, () => Promise<PreviewScenarioModule>>();
const moduleCache = new Map<string, Promise<PreviewScenarioModule>>();

for (const [path, loader] of Object.entries(scenarioModules)) {
  const slug = path.split("/")[2];
  if (slug) componentLoaders.set(slug, loader);
}

const states = new Map<HTMLElement, PreviewState>();
const SCENARIO_ID = /^([a-z0-9][a-z0-9-]*)\/([a-z0-9][a-z0-9-]*)$/;

function parseScenarioId(id: string): { slug: string; scenarioName: string } | null {
  const match = SCENARIO_ID.exec(id);
  if (!match) return null;
  return { slug: match[1]!, scenarioName: match[2]! };
}

function loadScenarioModule(slug: string): Promise<PreviewScenarioModule> | null {
  const loader = componentLoaders.get(slug);
  if (!loader) return null;
  let pending = moduleCache.get(slug);
  if (!pending) {
    pending = loader();
    moduleCache.set(slug, pending);
  }
  return pending;
}

function previewHost(id: string): HTMLElement {
  const host = document.createElement("div");
  host.className = "kit-preview-host";
  host.dataset["kitPreview"] = id;
  const parsed = parseScenarioId(id);
  if (parsed) {
    host.dataset["kitPreviewComponent"] = parsed.slug;
    host.dataset["kitPreviewScenario"] = parsed.scenarioName;
  }
  const fallback = document.createElement("div");
  fallback.className = "kit-preview-fallback";
  fallback.setAttribute("role", "status");
  fallback.textContent = "Loading preview…";
  host.append(fallback);
  return host;
}

function applyRuntimeMeta(
  host: HTMLElement,
  root: HTMLElement,
  meta: PreviewScenarioRuntimeMeta | undefined,
): void {
  const ssr = meta?.ssr !== false;
  host.dataset["kitPreviewSsr"] = String(ssr);
  if (meta?.flush) host.dataset["kitPreviewFlush"] = "true";
  if (!ssr) {
    const height = meta?.placeholderHeight ?? "120px";
    if (!host.style.minHeight) host.style.minHeight = height;
    root.style.minHeight = host.style.minHeight || height;
  }
}

/** In dev (`zensical serve`), a `kit-demo` fence stays raw HTML; replace it
 * with the same host the production post-processor emits. */
function upgradeDevFences(): void {
  for (const block of document.querySelectorAll<HTMLElement>(".language-text.highlight")) {
    const id = (block.textContent ?? "").trim();
    if (!SCENARIO_ID.test(id)) continue;
    block.replaceWith(previewHost(id));
  }
}

function showError(state: PreviewState, message: string): void {
  console.error(`[kit-ui previews] ${state.id}: ${message}`);
  state.root.replaceChildren();
  const error = document.createElement("div");
  error.className = "kit-preview-error";
  error.setAttribute("role", "alert");
  error.textContent = message;
  state.root.append(error);
}

function whenLinkReady(link: HTMLLinkElement): Promise<void> {
  if (link.sheet) return Promise.resolve();
  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      link.removeEventListener("load", finish);
      link.removeEventListener("error", finish);
      resolve();
    };
    link.addEventListener("load", finish);
    link.addEventListener("error", finish);
    // A stylesheet blocked by an extension or offline network must not hold
    // the component mount forever.
    setTimeout(finish, 2000);
  });
}

function upgradeDeclarativeShadow(host: HTMLElement): void {
  if (host.shadowRoot) return;
  const template = host.querySelector<HTMLTemplateElement>('template[shadowrootmode="open"]');
  if (!template) return;
  const shadow = host.attachShadow({ mode: "open" });
  shadow.append(template.content);
  template.remove();
}

function prepareHost(host: HTMLElement): PreviewState | null {
  const id = host.dataset["kitPreview"];
  if (!id) return null;
  const parsed = parseScenarioId(id);
  if (parsed) {
    host.dataset["kitPreviewComponent"] ??= parsed.slug;
    host.dataset["kitPreviewScenario"] ??= parsed.scenarioName;
  }
  // Browsers parse DSD on a full page load; instant navigation sets innerHTML
  // and leaves the template in the light DOM, so upgrade it manually.
  upgradeDeclarativeShadow(host);
  if (host.shadowRoot) host.querySelector("template[shadowrootmode]")?.remove();
  const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });
  let link = shadow.querySelector<HTMLLinkElement>("link[data-kit-preview-css]");
  if (!link) {
    link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = previewsCssUrl;
    link.dataset["kitPreviewCss"] = "";
    shadow.prepend(link);
  }
  let root = shadow.querySelector<HTMLElement>("[data-kit-preview-root]");
  if (!root) {
    root = document.createElement("div");
    root.dataset["kitPreviewRoot"] = "";
    shadow.append(root);
  }
  if (host.style.minHeight && !root.style.minHeight) {
    root.style.minHeight = host.style.minHeight;
  }
  if (!root.hasChildNodes()) {
    const placeholder = document.createElement("div");
    placeholder.className = "kit-preview-placeholder";
    placeholder.setAttribute("role", "status");
    placeholder.textContent =
      host.dataset["kitPreviewSsr"] === "false"
        ? "Preview loads on the client."
        : "Loading preview…";
    root.append(placeholder);
  }
  const state: PreviewState = {
    id,
    slug: parsed?.slug ?? id.split("/")[0] ?? "",
    scenarioName: parsed?.scenarioName ?? id.split("/")[1] ?? "",
    host,
    root,
    linkReady: whenLinkReady(link),
    destroyed: false,
    mounting: false,
  };
  if (!parsed || !componentLoaders.has(parsed.slug)) {
    showError(state, `Unknown preview scenario: ${id}`);
    return state;
  }
  return state;
}

async function mountHost(state: PreviewState): Promise<void> {
  if (state.destroyed || state.mounting) return;
  state.mounting = true;
  const { host, root } = state;
  try {
    await state.linkReady;
    if (state.destroyed || !host.isConnected) return;
    const pending = loadScenarioModule(state.slug);
    if (!pending) {
      showError(state, `Preview component "${state.slug}" has no scenario module.`);
      return;
    }
    const module = await pending;
    if (state.destroyed || !host.isConnected) return;
    applyRuntimeMeta(host, root, module.meta?.scenarios?.[state.scenarioName]);
    const component = module.scenarios[state.scenarioName];
    if (!component) {
      showError(state, `Unknown preview scenario: ${state.id}`);
      return;
    }
    root.replaceChildren();
    const instance = mount(component, { target: root });
    if (state.destroyed || !host.isConnected) {
      void unmount(instance);
      return;
    }
    state.instance = instance as Record<string, unknown>;
    host.dataset["kitPreviewMounted"] = "true";
  } catch (error) {
    if (state.destroyed) return;
    showError(state, error instanceof Error ? error.message : String(error));
    host.dataset["kitPreviewMounted"] = "false";
  }
}

function connectHost(state: PreviewState): void {
  if (state.destroyed) return;
  if (typeof IntersectionObserver !== "function") {
    void mountHost(state);
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      state.observer = undefined;
      void mountHost(state);
    },
    { rootMargin: "200px 0px", threshold: 0 },
  );
  state.observer = observer;
  observer.observe(state.host);
}

function disposeState(host: HTMLElement, state: PreviewState): void {
  state.destroyed = true;
  state.observer?.disconnect();
  state.observer = undefined;
  if (state.instance) {
    void unmount(state.instance as Parameters<typeof unmount>[0]);
    state.instance = undefined;
  }
  states.delete(host);
}

export function bootPreviews(): () => void {
  observeDocsTheme();
  let scanScheduled = false;
  const scan = () => {
    scanScheduled = false;
    upgradeDevFences();
    for (const [host, state] of states) {
      if (!host.isConnected || host.dataset["kitPreview"] !== state.id) {
        disposeState(host, state);
      }
    }
    for (const host of document.querySelectorAll<HTMLElement>("[data-kit-preview]")) {
      if (states.has(host)) continue;
      const state = prepareHost(host);
      if (!state) continue;
      states.set(host, state);
      if (componentLoaders.has(state.slug)) connectHost(state);
    }
  };
  const scheduleScan = () => {
    if (scanScheduled) return;
    scanScheduled = true;
    queueMicrotask(scan);
  };

  const onClick = (event: MouseEvent) => {
    const target =
      event.target instanceof Element
        ? event.target.closest<HTMLElement>("[data-kit-preview-load]")
        : null;
    if (!target) return;
    const id = target.dataset["kitPreviewLoad"];
    if (!id) return;
    event.preventDefault();
    const host = previewHost(id);
    target.replaceWith(host);
    scan();
  };

  scan();
  document.addEventListener("click", onClick);
  const io = new MutationObserver(scheduleScan);
  io.observe(document.documentElement, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["data-kit-preview", "data-md-color-scheme"],
  });

  return () => {
    document.removeEventListener("click", onClick);
    io.disconnect();
    for (const [host, state] of states) disposeState(host, state);
  };
}
