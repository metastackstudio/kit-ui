<script lang="ts">
  import ProviderBrandMark from "../../../lib/components/ProviderBrandMark.svelte";
  import ProviderButton from "../../../lib/components/ProviderButton.svelte";

  let clicked = $state(false);
  function continueWithGoogle(): void {
    clicked = true;
  }
</script>

<div style="display: flex; flex-direction: column; gap: 12px; max-width: 300px;">
  <ProviderBrandMark provider="sso" label="Enterprise SSO" />
  <ProviderButton
    provider="google"
    label={clicked ? "Signing in…" : "Continue with Google"}
    onclick={continueWithGoogle}
  />
</div>
