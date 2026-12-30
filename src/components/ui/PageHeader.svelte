<script lang="ts">
  import type { Snippet } from 'svelte';

  let {
    title,
    intro,
    children,
  }: { title: string; intro: string; children?: Snippet } = $props();
</script>

<header class="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
  <div class="min-w-0">
    <h1 class="text-2xl font-semibold tracking-tight">{title}</h1>
    <p class="mt-1 text-text-muted">{intro}</p>
  </div>
  {#if children}
    <div class="flex flex-wrap items-start gap-2">{@render children()}</div>
  {/if}
</header>
