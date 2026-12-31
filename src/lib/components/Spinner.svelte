<script lang="ts">
  interface Props {
    size?: number;
    /** Accessible label announced to screen readers. */
    label?: string;
  }

  let { size = 24, label = "Loading" }: Props = $props();
</script>

<span
  class="kit-spinner"
  style:width="{size}px"
  style:height="{size}px"
  role="status"
  aria-label={label}
></span>

<style>
  .kit-spinner {
    display: inline-block;
    box-sizing: border-box;
    border: 2px solid var(--border-default);
    border-top-color: var(--accent-blue);
    border-radius: 50%;
    /* kit-spin comes from theme.css. */
    animation: kit-spin 0.8s linear infinite;
    flex-shrink: 0;
  }

  /* Matches MEDIA.reducedMotion in breakpoints.ts. A stationary ring remains
   * recognizable as a loading indicator without relying on motion. A complete
   * ring avoids looking like a letter C when several indicators appear together. */
  @media (prefers-reduced-motion: reduce) {
    .kit-spinner {
      animation: none;
      border-color: currentColor;
    }
  }

  @media (forced-colors: active) {
    .kit-spinner {
      forced-color-adjust: none;
      border-color: CanvasText;
    }
  }
</style>
