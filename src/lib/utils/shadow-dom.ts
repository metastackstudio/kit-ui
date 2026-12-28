/*
 * Shadow-DOM-aware DOM helpers.
 *
 * A kit-ui component is expected to behave the same in light DOM and inside an
 * open shadow root (docs previews, app surfaces built from shadow hosts).
 * Document-level listeners see retargeted events (`event.target` is the shadow
 * host), `document.activeElement` is the host rather than the focused inner
 * element, `document.elementFromPoint` returns the host, and scroll events do
 * not cross the shadow boundary. These helpers cross those boundaries without
 * changing light-DOM behavior.
 */

export type QueryRoot = Document | ShadowRoot;

function isShadowRoot(node: Node | null): node is ShadowRoot {
  return typeof ShadowRoot !== "undefined" && node instanceof ShadowRoot;
}

/** The Document or ShadowRoot tree that owns `node`. */
export function rootOf(node: Node): QueryRoot {
  const root = node.getRootNode();
  if (typeof Document !== "undefined" && root instanceof Document) return root;
  if (isShadowRoot(root)) return root;
  const owner = node.ownerDocument;
  if (owner) return owner;
  return document;
}

/** The real event target inside an open shadow root, else `event.target`. */
export function eventOrigin(event: Event): Node | null {
  const path = typeof event.composedPath === "function" ? event.composedPath() : [];
  const first = path[0];
  if (typeof Node !== "undefined" && first instanceof Node) return first;
  return typeof Node !== "undefined" && event.target instanceof Node ? event.target : null;
}

/** Whether `node` is on the event's composed path (or contains the origin). */
export function eventPathContains(event: Event, node: Node): boolean {
  const path = typeof event.composedPath === "function" ? event.composedPath() : [];
  if (path.includes(node)) return true;
  if (typeof Node === "undefined") return false;
  return event.target instanceof Node && node.contains(event.target);
}

/** `Node.contains` that walks out through shadow hosts. */
export function composedContains(ancestor: Node, descendant: Node | null | undefined): boolean {
  let node: Node | null | undefined = descendant;
  while (node) {
    if (node === ancestor) return true;
    const parent = node.parentNode;
    node = isShadowRoot(parent) ? parent.host : parent;
  }
  return false;
}

/** `parentElement`, returning the shadow host when `node` sits in a shadow root. */
export function composedParentElement(node: Node): Element | null {
  const parent = node.parentNode;
  if (isShadowRoot(parent)) return parent.host;
  if (parent instanceof Element) return parent;
  return null;
}

/** The deepest focused element through any open shadow roots. */
export function deepActiveElement(root: Document | ShadowRoot = document): Element | null {
  let active: Element | null = root.activeElement;
  while (active?.shadowRoot?.activeElement) {
    active = active.shadowRoot.activeElement;
  }
  return active;
}

/** `elementFromPoint`, descending through open shadow roots to the real hit. */
export function elementFromPointDeep(
  x: number,
  y: number,
  root: QueryRoot = document,
): Element | null {
  let hit = root.elementFromPoint(x, y);
  while (hit?.shadowRoot) {
    const inner = hit.shadowRoot.elementFromPoint(x, y);
    if (!inner || inner === hit) break;
    hit = inner;
  }
  return hit;
}

/**
 * Listen for scroll events in the document AND in every shadow tree that
 * contains `node` (including nested shadow roots). Scroll events do not cross
 * shadow boundaries, so a window/document capture listener alone misses
 * scrolling inside a shadow preview.
 */
export function addComposedScrollListener(
  node: Node,
  listener: (event: Event) => void,
): () => void {
  const targets: EventTarget[] = [];
  if (typeof window !== "undefined") targets.push(window);
  const seen = new Set<EventTarget>(targets);
  let current: Node | null = node;
  while (current) {
    const root = current.getRootNode();
    if (isShadowRoot(root)) {
      if (!seen.has(root)) {
        seen.add(root);
        targets.push(root);
      }
      current = root.host;
      continue;
    }
    break;
  }
  for (const target of targets) {
    target.addEventListener("scroll", listener, { capture: true, passive: true });
  }
  return () => {
    for (const target of targets) {
      target.removeEventListener("scroll", listener, { capture: true });
    }
  };
}
