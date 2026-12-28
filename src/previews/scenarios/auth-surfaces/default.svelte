<script lang="ts">
  import FormField from "../../../lib/components/FormField.svelte";
  import Notice from "../../../lib/components/Notice.svelte";
  import PageFrame from "../../../lib/components/PageFrame.svelte";
  import type { FieldState } from "../../../lib/components/form-field.js";

  let email: FieldState = $state({
    id: "email",
    label: "Work email",
    value: "",
  });
</script>

<PageFrame title="Continue to Kenn">
  <Notice tone="info" message="Use your work account." />
  <FormField field={email} type="email" oninput={(value) => (email = { ...email, value })} />
</PageFrame>
