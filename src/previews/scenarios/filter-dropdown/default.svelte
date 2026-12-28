<script lang="ts">
  import FilterDropdown from "../../../lib/components/FilterDropdown.svelte";

  let states = $state(new Set(["open"]));
  const options = [
    { id: "open", label: "Open", color: "#16a34a" },
    { id: "merged", label: "Merged", color: "#7c3aed" },
    { id: "closed", label: "Closed", color: "#dc2626" },
  ];
  function toggle(id: string): void {
    const next = new Set(states);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    states = next;
  }
</script>

<FilterDropdown
  label="State"
  badgeCount={states.size}
  sections={[
    {
      title: "PR state",
      items: options.map((o) => ({
        id: o.id,
        label: o.label,
        color: o.color,
        active: states.has(o.id),
        onSelect: () => toggle(o.id),
      })),
    },
  ]}
  resetLabel="Clear filters"
  onReset={() => (states = new Set())}
/>
