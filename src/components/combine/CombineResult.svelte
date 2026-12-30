<script lang="ts">
  import { copy } from '../../copy';
  import { appState } from '../../state/app-state.svelte';
  import Button from '../ui/Button.svelte';
  import Dialog from '../ui/Dialog.svelte';
  import Icon from '../ui/Icon.svelte';
  import IconTile from '../ui/IconTile.svelte';

  const result = $derived(appState.snapshot.combine.result);
  const controls = $derived(appState.controls);
</script>

{#if result}
  <section
    class="card flex flex-wrap items-center gap-4 p-5"
    aria-labelledby="new-file"
  >
    <IconTile name="check" large />
    <div class="min-w-0 flex-1 basis-80">
      <h2 id="new-file" class="font-semibold">{copy.combine.created}</h2>
      <dl class="mt-2 flex flex-wrap gap-x-8 gap-y-2 text-sm">
        <div>
          <dt class="text-text-muted">{copy.combinedFileName}</dt>
          <dd class="break-all font-mono">{result.stem}</dd>
        </div>
        <div>
          <dt class="text-text-muted">Inputs</dt>
          <dd>{result.inputCount}</dd>
        </div>
        <div>
          <dt class="text-text-muted">Total rows</dt>
          <dd>{result.totalRows}</dd>
        </div>
      </dl>
    </div>
    <div class="flex flex-wrap gap-2">
      <Button
        variant="primary"
        disabled={!controls.combine.enabled}
        describedBy="file-job-note"
        onclick={() => appState.generateDerived()}
      >
        <Icon name="reports" />
        {copy.generateXlsx}
      </Button>
      <Button
        disabled={!controls.combine.enabled}
        describedBy="file-job-note"
        onclick={() => appState.openDerivedFolder()}
      >
        <Icon name="folder" />
        {copy.openCombinedFolder}
      </Button>
    </div>
  </section>
{/if}

<Dialog
  title={copy.replaceTitle}
  open={appState.replaceDialogOpen}
  onClose={() => appState.cancelReplaceReport()}
>
  <p>{copy.replaceBody}</p>
  {#snippet actions()}
    <Button variant="primary" onclick={() => appState.cancelReplaceReport()}>
      {copy.cancel}
    </Button>
    <Button onclick={() => appState.confirmReplaceDerived()}>
      {copy.replace}
    </Button>
  {/snippet}
</Dialog>
