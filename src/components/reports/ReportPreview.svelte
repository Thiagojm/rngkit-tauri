<script lang="ts">
  import { copy, foldLabel } from '../../copy';
  import type { ReportPreview } from '../../state/types';
  import Icon from '../ui/Icon.svelte';
  import IconTile from '../ui/IconTile.svelte';

  let { preview }: { preview: ReportPreview } = $props();

  const facts = $derived([
    ['Kind', preview.kindLabel],
    ['Origin', preview.origin],
    ['Source', preview.source],
    [copy.fold.label, foldLabel(preview.fold)],
    [copy.sampleBits, preview.sampleBits],
    [copy.sampleInterval, preview.intervalSeconds],
    ['Rows', preview.rowCount],
    ['Status', preview.status],
  ] as const);
</script>

<div class="flex flex-col gap-5 p-5">
  <div class="flex items-start gap-4">
    <IconTile name="reports" large />
    <dl class="flex min-w-0 flex-1 flex-col gap-3">
      <div>
        <dt class="text-sm text-text-muted">{copy.reportFile}</dt>
        <dd class="break-all font-mono font-semibold">
          {preview.reportBasename}
        </dd>
      </div>
      <div>
        <dt class="text-sm text-text-muted">{copy.inputFile}</dt>
        <dd class="break-all font-mono text-sm">{preview.inputBasename}</dd>
      </div>
    </dl>
    <span
      class="hidden shrink-0 items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-sm font-medium sm:flex {preview.conflict
        ? 'text-text-muted'
        : 'text-status-ready'}"
    >
      <Icon name={preview.conflict ? 'reports' : 'check'} />
      {preview.conflict ? copy.reports.exists : copy.reports.ready}
    </span>
  </div>
  <dl
    class="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border @[44rem]/reports:grid-cols-4"
  >
    {#each facts as [label, value] (label)}
      <div class="bg-surface-raised px-4 py-3">
        <dt class="text-sm text-text-muted">{label}</dt>
        <dd class="mt-0.5 font-medium break-words">{value}</dd>
      </div>
    {/each}
  </dl>
  {#if preview.warning}
    <p class="text-sm text-text-muted" role="note">{preview.warning}</p>
  {/if}
  {#if preview.conflict}
    <p class="text-sm text-text-muted" role="note">
      {copy.reports.existsNote}
    </p>
  {/if}
</div>
