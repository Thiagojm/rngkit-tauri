<script lang="ts">
  import type { Snippet } from 'svelte';

  type Variant = 'primary' | 'secondary' | 'ghost' | 'stop';

  let {
    variant = 'secondary',
    disabled = false,
    disabledReason = '',
    describedBy,
    type = 'button',
    wide = false,
    onclick,
    children,
  }: {
    variant?: Variant;
    disabled?: boolean;
    disabledReason?: string;
    /** Id of a reason rendered elsewhere; suppresses the inline reason. */
    describedBy?: string;
    type?: 'button' | 'submit';
    wide?: boolean;
    onclick?: (event: MouseEvent) => void;
    children: Snippet;
  } = $props();

  const reasonId = $props.id();
  const inlineReason = $derived(disabled && !describedBy ? disabledReason : '');

  const variantClass = $derived(
    {
      primary:
        'border-transparent bg-action text-text-inverse hover:bg-action-hover disabled:bg-surface-muted disabled:text-text-muted',
      secondary:
        'border-border bg-surface-raised text-text hover:bg-surface-muted disabled:border-transparent disabled:bg-surface-muted disabled:text-text-muted',
      ghost:
        'border-transparent text-text hover:bg-surface-muted disabled:bg-surface-muted disabled:text-text-muted',
      stop: 'border-transparent bg-action-stop text-action-stop-text hover:bg-action-stop-hover disabled:bg-surface-muted disabled:text-text-muted',
    }[variant],
  );
</script>

<div class="flex flex-col items-start gap-1">
  <button
    {type}
    class="flex items-center justify-center gap-2 rounded-md border py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed {wide
      ? 'w-full px-1'
      : 'px-3'} {variantClass}"
    {disabled}
    aria-describedby={disabled
      ? describedBy || (inlineReason ? reasonId : undefined)
      : undefined}
    {onclick}
  >
    {@render children()}
  </button>
  {#if inlineReason}
    <p id={reasonId} class="text-sm text-text-muted">{inlineReason}</p>
  {/if}
</div>
