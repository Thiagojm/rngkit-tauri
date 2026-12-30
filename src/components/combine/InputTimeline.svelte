<script lang="ts">
  import { copy } from '../../copy';
  import type { CombineInputRow } from '../../state/types';

  let { inputs }: { inputs: CombineInputRow[] } = $props();

  const spans = $derived(
    inputs.map((row) => ({
      id: row.inputId,
      valid: row.valid,
      start: Date.parse(row.firstTimestamp),
      end: Date.parse(row.lastTimestamp),
    })),
  );
  const first = $derived(Math.min(...spans.map((span) => span.start)));
  const last = $derived(Math.max(...spans.map((span) => span.end)));
  // An unreadable timestamp makes the range NaN and hides the picture.
  const range = $derived(last - first);
</script>

<!-- A picture of the Time range values listed above, so it is hidden from
     screen readers. -->
{#if spans.length > 1 && range > 0}
  <div class="px-4 pt-3 pb-4" aria-hidden="true">
    <p class="text-sm text-text-muted">{copy.combine.timeline}</p>
    <div
      class="relative mt-2 h-3 overflow-hidden rounded-full bg-surface-muted"
    >
      {#each spans as span (span.id)}
        <span
          class={[
            'absolute inset-y-0 rounded-full',
            span.valid ? 'bg-action' : 'bg-status-failed',
          ]}
          style:left="min({((span.start - first) / range) * 100}%, 100% -
          0.5rem)"
          style:width="max({((span.end - span.start) / range) * 100}%, 0.5rem)"
        ></span>
      {/each}
    </div>
  </div>
{/if}
