<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { IconName } from '../ui/Icon.svelte';
  import IconTile from '../ui/IconTile.svelte';

  let {
    id,
    title,
    icon,
    children,
  }: { id: string; title: string; icon: IconName; children: Snippet } =
    $props();
</script>

<section class="card flex flex-col gap-4 p-5" aria-labelledby={id}>
  <div class="flex items-center gap-3">
    <IconTile name={icon} />
    <h2 tabindex="-1" {id} class="scroll-mt-8 text-lg font-semibold">
      {title}
    </h2>
  </div>
  {@render children()}
</section>
