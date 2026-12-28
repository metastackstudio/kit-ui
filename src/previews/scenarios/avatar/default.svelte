<script lang="ts">
  import Avatar from "../../../lib/components/Avatar.svelte";

  const user = { name: "Ada Lovelace", avatarUrl: undefined, id: "ada" };
</script>

<Avatar name={user.name} src={user.avatarUrl} colorKey={user.id} size={32} />
<Avatar name="Grace Hopper" colorKey="grace" size={32} tone="neutral" />
