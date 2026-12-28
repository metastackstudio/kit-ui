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

<div class="auth-preview">
  <PageFrame title="Continue to Kenn">
    <div class="auth-preview__stack">
      <Notice tone="info" message="Use your work account." />
      <FormField field={email} type="email" oninput={(value) => (email = { ...email, value })} />
    </div>
  </PageFrame>
</div>

<style>
  .auth-preview {
    --kit-page-frame-min-height: 0;
  }

  .auth-preview__stack {
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
  }
</style>
