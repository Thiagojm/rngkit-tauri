<script lang="ts">
  import { copy } from '../../copy';
</script>

<!-- A drawing, not data: it only shows what the lines on the chart are. -->
<figure class="flex flex-col gap-2">
  <svg
    viewBox="0 0 480 170"
    class="w-full rounded-lg border border-border bg-surface"
    role="img"
    aria-label="Example chart: a line that moves around zero, between two dashed guide lines."
    fill="none"
  >
    <g stroke="var(--color-chart-ref)" stroke-dasharray="6 4">
      <path d="M44 30H464M44 140H464" />
    </g>
    <path d="M44 85H464" stroke="var(--color-chart-zero)" />
    <path
      d="M44 85L62 62L80 74L98 48L116 58L134 40L152 55L170 70L188 64L206 82L224 96L242 88L260 104L278 98L296 112L314 101L332 107L350 92L368 97L386 84L404 90L422 78L440 82L464 74"
      stroke="var(--color-chart-z)"
      stroke-width="2.5"
      stroke-linejoin="round"
    />
    <g fill="var(--color-chart-axis)" font-size="12" text-anchor="end">
      <text x="36" y="34">+1.96</text>
      <text x="36" y="89">0</text>
      <text x="36" y="144">-1.96</text>
    </g>
  </svg>
  <figcaption class="text-sm text-text-muted">
    Example only. The solid line is {copy.metrics.cumulativeZ}; the others are
    fixed guides.
  </figcaption>
</figure>
