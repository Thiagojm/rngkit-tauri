<script lang="ts">
  import { copy } from '../../copy';
  import { appState } from '../../state/app-state.svelte';
  import Icon from './Icon.svelte';

  /** Why file work is unavailable. Buttons point here with `file-job-note`. */
  const reason = $derived(appState.controls.reports.reason);
</script>

{#if appState.runningJob}
  <p
    id="file-job-note"
    class="card flex items-center gap-3 px-4 py-3 text-sm font-medium"
    role="status"
  >
    <span class="animate-spin text-action"><Icon name="refresh" /></span>
    {copy.running[appState.runningJob]}
  </p>
{:else if reason}
  <p id="file-job-note" class="card px-4 py-3 text-sm text-text-muted">
    {reason}
  </p>
{/if}
{#if appState.snapshot.preferencesWarning}
  <p class="card flex items-start gap-3 px-4 py-3 text-sm" role="alert">
    <span class="mt-0.5 text-status-failed"><Icon name="alert" /></span>
    {appState.snapshot.preferencesWarning}
  </p>
{/if}
