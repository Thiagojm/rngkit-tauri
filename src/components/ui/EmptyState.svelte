<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { IconName } from './Icon.svelte';
  import IconTile from './IconTile.svelte';

  let {
    icon,
    title,
    text,
    children,
  }: {
    icon: IconName;
    title: string;
    text: string;
    children: Snippet;
  } = $props();
</script>

<section
  class="card flex flex-col items-center justify-center gap-3 min-h-96 px-6 py-12 text-center"
>
  <IconTile name={icon} large />
  <p class="mt-1 text-lg font-semibold">{title}</p>
  <p class="max-w-md text-sm leading-relaxed text-text-muted">{text}</p>
  <div class="mt-2 flex flex-col items-center">{@render children()}</div>
</section>
