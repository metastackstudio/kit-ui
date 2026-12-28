// Mounts the shadow-root scenario fixture inside an open shadow root, with
// the document's injected component CSS copied into the shadow tree. Served
// by the Vite dev server.
import { mount, unmount } from "svelte";
import ShadowRootScenarios from "./ShadowRootScenarios.svelte";

export function mountShadowScenarios() {
  const host = document.createElement("div");
  host.id = "shadow-scenario-host";
  host.style.cssText =
    "position:fixed;inset:0;overflow:auto;z-index:10;background:var(--bg-primary,#fff);";
  document.body.append(host);
  const shadow = host.attachShadow({ mode: "open" });
  const style = document.createElement("style");
  shadow.append(style);
  const app = document.createElement("div");
  shadow.append(app);
  const copyStyles = () => {
    style.textContent = Array.from(document.querySelectorAll("style"))
      .map((node) => node.textContent ?? "")
      .join("\n");
  };
  copyStyles();
  const instance = mount(ShadowRootScenarios, { target: app });
  // The dev server can insert a component's injected style just after mount.
  requestAnimationFrame(copyStyles);
  return {
    host,
    shadow,
    style,
    app,
    copyStyles,
    unmount: () => {
      void unmount(instance);
      host.remove();
    },
  };
}
