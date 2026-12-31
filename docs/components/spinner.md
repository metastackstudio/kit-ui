# Spinner

Simple loading spinner (`role="status"`). Extracted from agentsview's modal
spinner.

With `prefers-reduced-motion: reduce` (the CSS equivalent of
`MEDIA.reducedMotion`), the spinner becomes a static complete ring. Give it an
appropriate accessible `label` and provide visible loading text when the
surrounding context does not already explain the pending work. When another
element owns the status announcement, hide the spinner from assistive technology.

```svelte
<Spinner />
<Spinner size={16} />
<Spinner size={40} label="Loading sessions" />
```

## Props

| Prop    | Type     | Default     | Notes          |
| ------- | -------- | ----------- | -------------- |
| `size`  | `number` | `24`        | Diameter in px |
| `label` | `string` | `"Loading"` | aria-label     |

See [action feedback](../action-feedback.md) for composing these primitives.
