<script lang="ts">
  import SelectDropdown from "../../../lib/components/SelectDropdown.svelte";
  import type { SelectDropdownOption } from "../../../lib/components/select-dropdown.js";

  let sort = $state("updated");
  const options: SelectDropdownOption[] = [
    { value: "updated", label: "Recently updated" },
    { value: "created", label: "Newest" },
    { value: "rebase", label: "Rebase and merge", triggerLabel: "Rebase", disabled: true },
  ];
</script>

<SelectDropdown value={sort} {options} title="Sort" onchange={(v) => (sort = v)} />
