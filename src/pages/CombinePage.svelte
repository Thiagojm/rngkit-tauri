<script lang="ts">
  import CombineActions from '../components/combine/CombineActions.svelte';
  import CombineResult from '../components/combine/CombineResult.svelte';
  import CompatibilitySummary from '../components/combine/CompatibilitySummary.svelte';
  import InputTable from '../components/combine/InputTable.svelte';
  import InputTimeline from '../components/combine/InputTimeline.svelte';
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
  const inputs = $derived(appState.snapshot.combine.inputs);
</script>

<div class="@container/combine flex max-w-7xl min-w-0 flex-col gap-5">
  <PageHeader title={copy.destinations.combine} intro={copy.intro.combine}>
    <Button
      disabled={!controls.openCombineWorkingFolder.enabled}
      describedBy="file-job-note"
      onclick={() => appState.openCombineWorkingFolder()}
    >
      <Icon name="folder" />
      {copy.openWorkingFolder}
    </Button>
    <HelpLink topic="help-combining-files" />
  </PageHeader>
  <FileJobNotice />
  {#if inputs.length === 0}
    <EmptyState
      icon="combine"
      title={copy.noCombineInputs}
      text={copy.combine.emptyBody}
    >
      <Button
        variant="primary"
        disabled={!controls.combine.enabled}
        describedBy="file-job-note"
        onclick={() => appState.chooseCsvInputs()}
      >
        <Icon name="plus" />
        {copy.chooseCsvInputs}
      </Button>
    </EmptyState>
    <ul class="grid gap-4 @[40rem]/combine:grid-cols-3">
      {#each copy.combine.rules as rule (rule.title)}
        <li class="card flex gap-3 p-4">
          <IconTile name={rule.icon} />
          <div class="min-w-0 text-sm">
            <p class="font-medium">{rule.title}</p>
            <p class="mt-0.5 text-text-muted">{rule.text}</p>
          </div>
        </li>
      {/each}
    </ul>
  {:else}
    <section class="card min-w-0" aria-labelledby="input-files">
      <div class="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <h2 id="input-files" class="font-semibold">
          {copy.combine.listTitle}
          <span class="ms-1 font-normal text-text-muted">{inputs.length}</span>
        </h2>
        <CombineActions />
      </div>
      <InputTable />
      <InputTimeline {inputs} />
      <CompatibilitySummary />
    </section>
  {/if}
  <CombineResult />
</div>
