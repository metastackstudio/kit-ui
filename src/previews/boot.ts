import { mount, unmount } from "svelte";
import { observeDocsTheme } from "./theme";
import type { PreviewComponentMeta, PreviewScenarioMeta, PreviewScenarioModule } from "./types";

interface CatalogEntry {
  id: string;
  slug: string;
  scenarioName: string;
  component: PreviewComponentMeta;
  scenario: PreviewScenarioMeta;
}

interface PreviewState {
  id: string;
  spec: CatalogEntry;
  host: HTMLElement;
  root: HTMLElement;
  linkReady: Promise<void>;
  observer?: IntersectionObserver;
  instance?: Record<string, unknown>;
  destroyed: boolean;
  mounting: boolean;
}

const metaModules = import.meta.glob<{ default: PreviewComponentMeta }>("./scenarios/*/meta.ts", {
  eager: true,
});
const scenarioModules = import.meta.glob<PreviewScenarioModule>("./scenarios/*/index.ts");

// The stylesheet is linked both document-wide (tokens, body portals) and
// inside each shadow root (component CSS). Resolve it beside the entry module
// URL so the same build works at /docs/ and at the docs-dev root, without
// making Vite treat the source CSS as a static asset import.
const entryUrl = import.meta.url;
const previewsCssUrl = `${entryUrl.slice(0, entryUrl.lastIndexOf("/") + 1)}previews.css`;

const catalog = new Map<string, CatalogEntry>();
const componentLoaders = new Map<string, () => Promise<PreviewScenarioModule>>();

for (const [path, module] of Object.entries(metaModules)) {
  const slug = path.split("/")[2];
  if (!slug) continue;
  const meta = module.default;
  for (const [scenarioName, scenario] of Object.entries(meta.scenarios)) {
    const id = `${slug}/${scenarioName}`;
    catalog.set(id, { id, slug, scenarioName, component: meta, scenario });
  }
}
for (const [path, loader] of Object.entries(scenarioModules)) {
  const slug = path.split("/")[2];
  if (slug) componentLoaders.set(slug, loader);
}

const states = new Map<HTMLElement, PreviewState>();
const SCENARIO_ID = /^[a-z0-9][a-z0-9-]*\/[a-z0-9][a-z0-9-]*$/;

function previewHost(id: string): HTMLElement {
  const spec = catalog.get(id);
  const host = document.createElement("div");
  host.className = "kit-preview-host";
  host.dataset["kitPreview"] = id;
  if (spec) {
    host.dataset["kitPreviewComponent"] = spec.slug;
    host.dataset["kitPreviewScenario"] = spec.scenarioName;
    host.dataset["kitPreviewInteractive"] = String(spec.scenario.interactive !== false);
    host.dataset["kitPreviewSsr"] = String(spec.scenario.ssr !== false);
    if (spec.scenario.flush) host.dataset["kitPreviewFlush"] = "true";
  }
  const fallback = document.createElement("div");
  fallback.className = "kit-preview-fallback";
  fallback.setAttribute("role", "status");
  fallback.textContent =
    spec?.scenario.ssr === false ? "Preview loads on the client." : "Loading preview…";
  host.append(fallback);
  if (spec?.scenario.ssr === false) {
    host.style.minHeight = spec.scenario.placeholderHeight ?? "120px";
  }
  return host;
}

/** In dev (`zensical serve`), a `kit-demo` fence stays raw HTML; replace it
 * with the same host the production post-processor emits. */
function upgradeDevFences(): void {
  for (const block of document.querySelectorAll<HTMLElement>(".language-text.highlight")) {
    const id = (block.textContent ?? "").trim();
    if (!SCENARIO_ID.test(id)) continue;
    const host = previewHost(id);
    if (!catalog.has(id)) {
      const fallback = host.querySelector(".kit-preview-fallback");
      if (fallback) fallback.textContent = `Unknown preview scenario: ${id}`;
      console.error(`[kit-ui previews] unknown scenario "${id}"`);
    }
    block.replaceWith(host);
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
  const spec = catalog.get(id);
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
  if (spec && spec.scenario.ssr === false) {
    root.style.minHeight = spec.scenario.placeholderHeight ?? "120px";
  }
  if (!root.hasChildNodes()) {
    const placeholder = document.createElement("div");
    placeholder.className = "kit-preview-placeholder";
    placeholder.setAttribute("role", "status");
    placeholder.textContent =
      spec?.scenario.ssr === false ? "Preview loads on the client." : "Loading preview…";
    root.append(placeholder);
  }
  const state: PreviewState = {
    id,
    spec: spec ?? {
      id,
      slug: id.split("/")[0] ?? "",
      scenarioName: id.split("/")[1] ?? "",
      component: { title: "", scenarios: {} },
      scenario: { title: "" },
    },
    host,
    root,
    linkReady: whenLinkReady(link),
    destroyed: false,
    mounting: false,
  };
  if (!spec) {
    showError(state, `Unknown preview scenario: ${id}`);
    return state;
  }
  return state;
}

async function mountHost(state: PreviewState): Promise<void> {
  if (state.destroyed || state.mounting) return;
  state.mounting = true;
  const { host, root, spec } = state;
  try {
    await state.linkReady;
    if (state.destroyed || !host.isConnected) return;
    const loader = componentLoaders.get(spec.slug);
    if (!loader) {
      showError(state, `Preview component "${spec.slug}" has no scenario module.`);
      return;
    }
    const module = await loader();
    if (state.destroyed || !host.isConnected) return;
    const component = module.scenarios[spec.scenarioName];
    if (!component) {
      showError(state, `Unknown preview scenario: ${spec.id}`);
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
      if (state.spec.component && catalog.has(state.id)) connectHost(state);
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
