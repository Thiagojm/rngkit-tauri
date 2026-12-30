<script lang="ts" module>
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
    stop: 'M7 7h10v10H7z',
    check: 'M5 12.5l4.5 4.5L19 7.5',
    alert: 'M12 4L2.8 19.5h18.4zM12 10v4M12 16.8v.01',
    plus: 'M12 5v14M5 12h14',
    arrow: 'M5 12h14M13 6l6 6-6 6',
    usb: 'M8 3h8v6H8zM6 9h12v7a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5zM10.5 6v.01M13.5 6v.01',
    chip: 'M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4',
    code: 'M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14',
    table: 'M4 5h16v14H4zM4 10h16M4 14.5h16M10 10v9',
    chart: 'M4 4v16h16M7.5 15l3.5-4 3 2.5L19 8',
    shield: 'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z',
  };

  export type IconName = keyof typeof PATHS;
</script>

<script lang="ts">
  let { name, size = 'size-4' }: { name: IconName; size?: string } = $props();
</script>

<svg
  class="{size} shrink-0"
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
