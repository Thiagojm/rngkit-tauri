<script lang="ts">
  import { copy } from '../../copy';
  import { appState } from '../../state/app-state.svelte';
  import Button from '../ui/Button.svelte';
  import Dialog from '../ui/Dialog.svelte';

  const controls = $derived(appState.controls);
</script>

<div class="flex flex-wrap gap-2 border-t border-border bg-surface px-5 py-4">
  <Button
    variant="primary"
    disabled={!controls.generateReport.enabled}
    describedBy="file-job-note"
    onclick={() => appState.generateReport()}
  >
    {copy.generateReport}
  </Button>
  {#if appState.snapshot.reports.reportReady}
    <Button
      disabled={!controls.openReport.enabled}
      describedBy="file-job-note"
      onclick={() => appState.openReport()}
    >
      {copy.openReport}
    </Button>
    <Button
      disabled={!controls.openContainingFolder.enabled}
      describedBy="file-job-note"
      onclick={() => appState.openReportFolder()}
    >
      {copy.openContainingFolder}
    </Button>
  {/if}
  <div class="ms-auto">
    <Button
      variant="ghost"
      disabled={!controls.reports.enabled}
      describedBy="file-job-note"
      onclick={() => appState.chooseReportInput()}
    >
      {copy.chooseAnotherInput}
    </Button>
  </div>
</div>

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
    <Button onclick={() => appState.confirmReplaceReport()}>
      {copy.replace}
    </Button>
  {/snippet}
</Dialog>
