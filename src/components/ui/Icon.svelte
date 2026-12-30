<script lang="ts">
  const PATHS = {
    collect: 'M3 12h4l3 8 4-16 3 8h4',
    reports: 'M6 3h8l5 5v13H6zM14 3v5h5M9 13h7M9 17h7',
    combine: 'M4 5h3c5 0 4 7 9 7h4M4 19h3c5 0 4-7 9-7M17 9l3 3-3 3',
    help: 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .8-1 1.7M12 16.5v.01',
    refresh:
      'M20 11a8 8 0 0 0-14.9-3M4 4v4h4M4 13a8 8 0 0 0 14.9 3M20 20v-4h-4',
    download: 'M12 4v11M7 11l5 5 5-5M5 20h14',
    folder: 'M3 6h6l2 3h10v10H3z',
    play: 'M7 5l12 7-12 7z',
  };

  let { name }: { name: keyof typeof PATHS } = $props();
</script>

<svg
  class="size-4 shrink-0"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
>
  <path d={PATHS[name]} />
</svg>
