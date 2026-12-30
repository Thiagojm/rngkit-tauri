<script lang="ts">
  import Icon, { type IconName } from './Icon.svelte';

  let { name, large = false }: { name: IconName; large?: boolean } = $props();
</script>

<span
  class={[
    'inline-flex shrink-0 items-center justify-center bg-action-soft text-action-hover',
    large ? 'size-14 rounded-2xl' : 'size-9 rounded-lg',
  ]}
>
  <Icon {name} size={large ? 'size-7' : 'size-5'} />
</span>
