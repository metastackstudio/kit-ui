<script lang="ts">
  import Menu from "../../../src/lib/components/Menu.svelte";
  import MenuContent from "../../../src/lib/components/MenuContent.svelte";
  import MenuItem from "../../../src/lib/components/MenuItem.svelte";
  import MenuRadioGroup from "../../../src/lib/components/MenuRadioGroup.svelte";
  import MenuRadioItem from "../../../src/lib/components/MenuRadioItem.svelte";
  import MenuSeparator from "../../../src/lib/components/MenuSeparator.svelte";
  import MenuTrigger from "../../../src/lib/components/MenuTrigger.svelte";
</script>

<Menu open onopenchange={() => {}}>
  <MenuTrigger>Actions</MenuTrigger>
  <MenuContent ariaLabel="Actions">
    <MenuItem onselect={() => {}}>Rename</MenuItem>
    <MenuSeparator />
    <MenuRadioGroup value="a" onchange={() => {}} ariaLabel="Choice">
      <MenuRadioItem value="a">Alpha</MenuRadioItem>
      <MenuRadioItem value="b">Beta</MenuRadioItem>
    </MenuRadioGroup>
  </MenuContent>
</Menu>
