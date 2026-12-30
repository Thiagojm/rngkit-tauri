<script lang="ts">
  let {
    label,
    value,
    large = false,
  }: { label: string; value: string; large?: boolean } = $props();
</script>

<div
  class="flex min-w-0 flex-col justify-between rounded-lg bg-surface px-3 py-2 {large
    ? 'col-span-2'
    : ''}"
>
  <p class="text-sm text-text-muted">{label}</p>
  <p
    data-testid="metric-value"
    class="whitespace-nowrap font-mono tabular-nums {large
      ? 'text-3xl font-semibold text-action-hover'
      : 'text-lg text-text'}"
  >
    {value}
  </p>
</div>
