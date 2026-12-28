export type QueryRoot = Document | ShadowRoot;
/** The Document or ShadowRoot tree that owns `node`. */
export declare function rootOf(node: Node): QueryRoot;
/** The real event target inside an open shadow root, else `event.target`. */
export declare function eventOrigin(event: Event): Node | null;
/** Whether `node` is on the event's composed path (or contains the origin). */
export declare function eventPathContains(event: Event, node: Node): boolean;
/** `Node.contains` that walks out through shadow hosts. */
export declare function composedContains(ancestor: Node, descendant: Node | null | undefined): boolean;
/** `parentElement`, returning the shadow host when `node` sits in a shadow root. */
export declare function composedParentElement(node: Node): Element | null;
/** The deepest focused element through any open shadow roots. */
export declare function deepActiveElement(root?: Document | ShadowRoot): Element | null;
/** `elementFromPoint`, descending through open shadow roots to the real hit. */
export declare function elementFromPointDeep(x: number, y: number, root?: QueryRoot): Element | null;
/**
 * Listen for scroll events in the document AND in every shadow tree that
 * contains `node` (including nested shadow roots). Scroll events do not cross
 * shadow boundaries, so a window/document capture listener alone misses
 * scrolling inside a shadow preview.
 */
export declare function addComposedScrollListener(node: Node, listener: (event: Event) => void): () => void;
