<script lang="ts">
  import ReportActions from '../components/reports/ReportActions.svelte';
  import ReportPreview from '../components/reports/ReportPreview.svelte';
  import Button from '../components/ui/Button.svelte';
  import EmptyState from '../components/ui/EmptyState.svelte';
  import FileJobNotice from '../components/ui/FileJobNotice.svelte';
  import HelpLink from '../components/ui/HelpLink.svelte';
  import Icon from '../components/ui/Icon.svelte';
  import IconTile from '../components/ui/IconTile.svelte';
  import PageHeader from '../components/ui/PageHeader.svelte';
  import { copy } from '../copy';
  import { appState } from '../state/app-state.svelte';

  const controls = $derived(appState.controls);
  const preview = $derived(appState.snapshot.reports.preview);
</script>

<div class="@container/reports flex max-w-7xl flex-col gap-5">
  <PageHeader title={copy.destinations.reports} intro={copy.intro.reports}>
    <Button
      disabled={!controls.openReportWorkingFolder.enabled}
      describedBy="file-job-note"
      onclick={() => appState.openReportWorkingFolder()}
    >
      <Icon name="folder" />
      {copy.openWorkingFolder}
    </Button>
    <HelpLink topic="help-creating-reports" />
  </PageHeader>
  <FileJobNotice />
  <div class="grid gap-5 @[54rem]/reports:grid-cols-[minmax(0,1fr)_19rem]">
    {#if preview}
      <section class="card overflow-hidden" aria-label={copy.reportFile}>
        <ReportPreview {preview} />
        <ReportActions />
      </section>
    {:else}
      <EmptyState
        icon="reports"
        title={copy.noReportInput}
        text={copy.reports.emptyBody}
      >
        <Button
          variant="primary"
          disabled={!controls.reports.enabled}
          describedBy="file-job-note"
          onclick={() => appState.chooseReportInput()}
        >
          <Icon name="folder" />
          {copy.chooseReportInput}
        </Button>
      </EmptyState>
    {/if}
    <aside class="card p-5" aria-labelledby="report-contents">
      <h2 id="report-contents" class="font-semibold">
        {copy.reports.insideTitle}
      </h2>
      <ul class="mt-4 flex flex-col gap-4">
        {#each copy.reports.inside as item (item.title)}
          <li class="flex gap-3">
            <IconTile name={item.icon} />
            <div class="min-w-0 text-sm">
              <p class="font-medium">{item.title}</p>
              <p class="mt-0.5 text-text-muted">{item.text}</p>
            </div>
          </li>
        {/each}
      </ul>
      <p
        class="mt-5 flex gap-2 border-t border-border pt-4 text-sm text-text-muted"
      >
        <span class="mt-0.5"><Icon name="shield" /></span>
        {copy.reports.readOnly}
      </p>
    </aside>
  </div>
</div>
