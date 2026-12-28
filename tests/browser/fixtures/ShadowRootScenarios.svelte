<script lang="ts">
  import { createRawSnippet } from "svelte";
  import InboxIcon from "@lucide/svelte/icons/inbox";
  import type { DiffLineAnnotation } from "@pierre/diffs";
  import AdaptiveActionGrid from "../../../src/lib/components/AdaptiveActionGrid.svelte";
  import AppSidebar from "../../../src/lib/components/AppSidebar.svelte";
  import CommandPalette from "../../../src/lib/components/CommandPalette.svelte";
  import DatePicker from "../../../src/lib/components/DatePicker.svelte";
  import DetailDrawer from "../../../src/lib/components/DetailDrawer.svelte";
  import FilterDropdown from "../../../src/lib/components/FilterDropdown.svelte";
  import ImagePreview from "../../../src/lib/components/ImagePreview.svelte";
  import Menu from "../../../src/lib/components/Menu.svelte";
  import MenuContent from "../../../src/lib/components/MenuContent.svelte";
  import MenuItem from "../../../src/lib/components/MenuItem.svelte";
  import MenuSeparator from "../../../src/lib/components/MenuSeparator.svelte";
  import MenuTrigger from "../../../src/lib/components/MenuTrigger.svelte";
  import Modal from "../../../src/lib/components/Modal.svelte";
  import PierreFileDiff from "../../../src/lib/components/PierreFileDiff.svelte";
  import SelectDropdown from "../../../src/lib/components/SelectDropdown.svelte";
  import TextInput from "../../../src/lib/components/TextInput.svelte";
  import Typeahead from "../../../src/lib/components/Typeahead.svelte";
  import Tooltip from "../../../src/lib/components/Tooltip.svelte";
  import { overlayScrollbars } from "../../../src/lib/utils/overlay-scrollbars.js";
  import { keepListPosition } from "../../../src/lib/utils/list-position.js";

  const raw = (html: string) => createRawSnippet(() => ({ render: () => html }));

  let menuResult = $state("");
  let selectValue = $state("v0");
  let typeaheadValue = $state("ta-0");
  let filterPicked = $state("");
  let filterOpen = $state(true);
  let modalOpen = $state(false);
  let drawerOpen = $state(false);
  let nestedModalOpen = $state(false);
  let paletteOpen = $state(false);
  let paletteResult = $state("");
  let dateValue = $state("2026-07-14");
  let sidebarText = $state("");
  let gridOpen = $state(false);
  let pierreViewMode = $state<"unified" | "split">("unified");

  const selectOptions = Array.from({ length: 24 }, (_, i) => ({
    value: `v${i}`,
    label: `Option ${i}`,
  }));
  const filterSubmenu = raw(
    '<button type="button" data-testid="filter-submenu-action">Submenu action</button>',
  );
  const filterSections = $derived([
    {
      title: "Status",
      items: [
        {
          id: "open",
          label: "Open",
          active: filterOpen,
          onSelect: () => {
            filterOpen = !filterOpen;
            filterPicked = "open";
          },
        },
        {
          id: "folder",
          label: "Folder",
          active: false,
          submenu: filterSubmenu,
          onSelect: () => {},
        },
        {
          id: "quick",
          label: "Quick",
          active: false,
          closeOnSelect: true,
          onSelect: () => {
            filterPicked = "quick";
          },
        },
      ],
    },
  ]);
  const typeaheadOptions = Array.from({ length: 30 }, (_, i) => ({
    name: `ta-${i}`,
    label: `Typeahead option ${i}`,
  }));
  const paletteCommands = Array.from({ length: 30 }, (_, i) => ({
    id: `cmd-${i}`,
    label: `Command ${i}`,
    section: i < 15 ? "First" : "Second",
  }));
  const sidebarGroups = [
    {
      label: "Workspace",
      sections: [
        {
          id: "reports",
          label: "Reports",
          href: "/reports",
          icon: InboxIcon,
          viewRuns: [
            {
              heading: null,
              views: [{ id: "overview", label: "Overview", href: "/reports/overview" }],
            },
          ],
        },
      ],
    },
  ];
  const sidebarBrand = raw('<a href="#brand">Acme</a>');
  const sidebarBar = raw("<span>Reports</span>");
  const sidebarFooter = raw("<span>Footer</span>");
  const gridItems = [
    {
      id: "one",
      content: raw('<button type="button" data-testid="grid-item-one">Grid action one</button>'),
    },
    {
      id: "two",
      content: raw('<button type="button" data-testid="grid-item-two">Grid action two</button>'),
    },
    {
      id: "three",
      content: raw(
        '<button type="button" data-testid="grid-item-three">Grid action three</button>',
      ),
    },
    {
      id: "four",
      content: raw('<button type="button" data-testid="grid-item-four">Grid action four</button>'),
    },
  ];
  const pierrePatch = [
    "--- a/a.txt",
    "+++ b/a.txt",
    "@@ -1,6 +1,7 @@",
    " const one = 1;",
    " const two = 2;",
    "-const three = 3;",
    "+const third = 3;",
    "+extra",
    " four",
    " five",
    " six",
    "",
  ].join("\n");
  const pierreFile = { path: "a.txt", patch: pierrePatch };
  const pierreAnnotations: DiffLineAnnotation<unknown>[] = [
    { side: "additions", lineNumber: 2, metadata: { id: "mine" } },
  ];
  const previewSrc =
    "data:image/svg+xml," +
    encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="80" height="60"/>');

  function renderPierreAnnotation(annotation: DiffLineAnnotation<unknown>): HTMLElement {
    const id = (annotation.metadata as { id: string }).id;
    const wrapper = document.createElement("div");
    const area = document.createElement("textarea");
    area.setAttribute("aria-label", `Shadow comment ${id}`);
    wrapper.append(area);
    return wrapper;
  }
</script>

<div class="scenario">
  <h2>Menu</h2>
  <Menu>
    <MenuTrigger>Shadow menu</MenuTrigger>
    <MenuContent ariaLabel="Shadow actions">
      <MenuItem onselect={() => (menuResult = "rename")}>Rename</MenuItem>
      <MenuSeparator />
      <MenuItem onselect={() => (menuResult = "delete")}>Delete</MenuItem>
    </MenuContent>
  </Menu>
  <output data-testid="menu-result">{menuResult}</output>
  <button type="button" data-testid="after-menu-button">After menu</button>
</div>

<div class="scenario">
  <h2>Dropdowns</h2>
  <SelectDropdown
    value={selectValue}
    options={selectOptions}
    onchange={(value) => (selectValue = value)}
    title="Fruit"
  />
  <output data-testid="select-value">{selectValue}</output>
  <Typeahead
    value={typeaheadValue}
    options={typeaheadOptions}
    fallbackLabel="Choose an option"
    placeholder="Search options"
    onselect={(next) => (typeaheadValue = next)}
  />
  <output data-testid="typeahead-value">{typeaheadValue}</output>
  <FilterDropdown label="Shadow filters" sections={filterSections} />
  <output data-testid="filter-result">{filterPicked}</output>
  <button type="button" data-testid="outside-button">Outside</button>
</div>

<div class="scenario">
  <h2>Overlays</h2>
  <button type="button" data-testid="open-modal" onclick={() => (modalOpen = true)}>
    Open modal
  </button>
  <button type="button" data-testid="open-drawer" onclick={() => (drawerOpen = true)}>
    Open drawer
  </button>
  {#if modalOpen}
    <Modal title="Shadow modal" onclose={() => (modalOpen = false)}>
      <TextInput ariaLabel="Modal note" autofocus />
      <button type="button" data-testid="modal-first">First</button>
      <button type="button" data-testid="modal-last">Last</button>
    </Modal>
  {/if}
  {#if drawerOpen}
    <DetailDrawer title="Shadow drawer" onclose={() => (drawerOpen = false)}>
      <button
        type="button"
        data-testid="open-nested-modal"
        onclick={() => (nestedModalOpen = true)}
      >
        Open nested modal
      </button>
      {#if nestedModalOpen}
        <Modal title="Nested modal" onclose={() => (nestedModalOpen = false)}>
          <button type="button" data-testid="nested-modal-inner">Inside nested</button>
          <button
            type="button"
            data-testid="nested-modal-close"
            onclick={() => (nestedModalOpen = false)}
          >
            Close nested
          </button>
        </Modal>
      {/if}
    </DetailDrawer>
  {/if}
</div>

<div class="scenario">
  <h2>Tooltip</h2>
  <Tooltip text="Shadow tooltip">
    <button type="button" data-testid="tooltip-trigger">Hover target</button>
  </Tooltip>
</div>

<div class="scenario">
  <h2>Command palette</h2>
  <button type="button" data-testid="open-palette" onclick={() => (paletteOpen = true)}>
    Open palette
  </button>
  <output data-testid="palette-result">{paletteResult}</output>
  <CommandPalette
    bind:open={paletteOpen}
    commands={paletteCommands}
    onrun={(command) => (paletteResult = command.label)}
  />
</div>

<div class="scenario">
  <h2>Date picker</h2>
  <DatePicker value={dateValue} onchange={(next) => (dateValue = next)} ariaLabel="Shadow date" />
  <output data-testid="date-value">{dateValue}</output>
</div>

<div class="scenario">
  <h2>Sidebar and action grid</h2>
  <div class="sidebar-wrap">
    <AppSidebar
      groups={sidebarGroups}
      location={{ section: "reports", view: "overview" }}
      page="/reports/overview"
      storageKey="shadow-root-test-sidebar"
      brand={sidebarBrand}
      narrowBar={sidebarBar}
      footer={sidebarFooter}
    />
  </div>
  <input aria-label="Shadow text input" bind:value={sidebarText} />
  <div class="grid-wrap">
    <AdaptiveActionGrid items={gridItems} ariaLabel="Shadow grid actions" bind:open={gridOpen} />
  </div>
  <button
    type="button"
    class="grid-close"
    data-testid="grid-close-outside"
    onmousedown={(event) => event.preventDefault()}
    onclick={() => (gridOpen = false)}
  >
    Close grid outside
  </button>
</div>

<div class="scenario">
  <h2>Scrollable surfaces</h2>
  <div class="scroll-box" data-testid="overlay-scroll" {@attach overlayScrollbars()}>
    <div class="scroll-content">Scrollable content</div>
  </div>
  <div
    class="list-box"
    data-testid="shadow-list"
    {@attach keepListPosition("shadow-list", () => 20)}
  >
    {#each Array.from({ length: 20 }, (_, i) => i) as i (i)}
      <div class="list-row" data-list-row={`row-${i}`}>Row {i}</div>
    {/each}
  </div>
</div>

<div class="scenario">
  <h2>Pierre diff</h2>
  <PierreFileDiff
    file={pierreFile}
    viewMode={pierreViewMode}
    workerPool={null}
    lineAnnotations={pierreAnnotations}
    renderAnnotation={renderPierreAnnotation}
  />
  <button
    type="button"
    data-testid="pierre-toggle"
    onmousedown={(event) => event.preventDefault()}
    onclick={() => (pierreViewMode = pierreViewMode === "unified" ? "split" : "unified")}
  >
    Toggle diff layout
  </button>
</div>

<div class="scenario">
  <h2>Image previews</h2>
  <ImagePreview src={previewSrc} alt="Shadow preview one" />
  <ImagePreview src={previewSrc} alt="Shadow preview two" />
</div>

<style>
  .scenario {
    margin-bottom: 16px;
  }

  .sidebar-wrap {
    width: 1100px;
    height: 360px;
  }

  .grid-wrap {
    width: 320px;
  }

  .grid-close {
    margin-left: 240px;
  }

  .scroll-box,
  .list-box {
    width: 240px;
    height: 120px;
    overflow: auto;
    border: 1px solid #888;
  }

  .scroll-content {
    height: 600px;
  }

  .list-row {
    height: 32px;
  }
</style>
