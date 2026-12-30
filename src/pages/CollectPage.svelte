<script lang="ts">
  import LiveZChart from '../components/collect/LiveZChart.svelte';
  import SessionConfiguration from '../components/collect/SessionConfiguration.svelte';
  import ErrorPanel from '../components/ui/ErrorPanel.svelte';
  import HelpLink from '../components/ui/HelpLink.svelte';
  import MetricCard from '../components/ui/MetricCard.svelte';
  import PageHeader from '../components/ui/PageHeader.svelte';
  import { copy } from '../copy';
  import { appState } from '../state/app-state.svelte';

  const collection = $derived(appState.snapshot.collection);
</script>

<div class="flex flex-col gap-4">
  <PageHeader title={copy.destinations.collect} intro={copy.intro.collect}>
    <HelpLink topic="help-collecting-safely" />
  </PageHeader>
  <div class="@container/collect">
    <div
      class="grid grid-cols-1 gap-4 @[52rem]/collect:grid-cols-[minmax(16rem,20rem)_minmax(0,1fr)]"
    >
      <SessionConfiguration />

      <section
        class="@container/monitor card flex min-w-0 flex-col gap-3 self-start px-2 py-3 @[52rem]/collect:p-4"
        aria-labelledby="collect-monitor"
      >
        <h2 id="collect-monitor" class="font-semibold">Monitoring</h2>
        <ErrorPanel />
        <div class="grid grid-cols-2 gap-2 @min-[28rem]/monitor:grid-cols-3">
          <MetricCard
            large
            label={copy.metrics.cumulativeZ}
            value={collection.cumulativeZLabel}
          />
          <MetricCard
            label={copy.metrics.onesShare}
            value={collection.onesProportionLabel}
          />
          <MetricCard
            label={copy.metrics.samples}
            value={String(collection.sampleCount)}
          />
          <MetricCard
            label={copy.metrics.elapsed}
            value={collection.elapsedLabel}
          />
          <MetricCard
            label={copy.metrics.overruns}
            value={String(collection.overrunCount)}
          />
        </div>
        <LiveZChart />
      </section>
    </div>
  </div>
</div>
