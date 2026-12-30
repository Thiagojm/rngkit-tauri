<script lang="ts">
  import { copy } from '../../copy';
  import { openDownloadPage, safeErrorMessage } from '../../ipc/client';
  import { appState } from '../../state/app-state.svelte';
  import Button from '../ui/Button.svelte';

  const update = $derived(appState.snapshot.update);
  const installing = $derived(update.phase === 'installing');
  const failed = $derived(update.phase === 'installFailed');
  const control = $derived(appState.controls.installUpdate);
  const needsPassword = navigator.userAgent.includes('Linux');
  let linkError = $state<string | null>(null);

  async function openPage(): Promise<void> {
    linkError = null;
    try {
      await openDownloadPage();
    } catch (error) {
      linkError = safeErrorMessage(error);
    }
  }
</script>

{#if update.availableVersion && !appState.updateDismissed}
  <section
    id="update-banner"
    tabindex="-1"
    class="flex flex-wrap items-start gap-x-6 gap-y-3 border-b border-border bg-action-soft px-4 py-3"
    aria-label={copy.update.region}
    data-testid="update-banner"
  >
    <div class="min-w-64 flex-1 text-sm" role="status">
      {#if installing}
        <p class="font-medium">
          {copy.update.installing(update.availableVersion)}
        </p>
      {:else if failed}
        <p class="font-medium">{copy.update.failed}</p>
      {:else}
        <p class="font-medium">
          {copy.update.available(update.availableVersion)}
        </p>
        <p class="text-text-muted">
          {copy.update.availableDetail(update.currentVersion)}
        </p>
      {/if}
      {#if needsPassword}
        <p class="text-text-muted">{copy.update.password}</p>
      {/if}
      {#if linkError}
        <p>{linkError}</p>
      {/if}
    </div>
    {#if !installing}
      <div class="flex flex-wrap items-start gap-2">
        <Button
          variant="primary"
          disabled={!control.enabled}
          disabledReason={control.reason}
          onclick={() => appState.installUpdate()}
        >
          {failed ? copy.update.retry : copy.update.install}
        </Button>
        <Button onclick={openPage}>
          {failed ? copy.update.downloadPage : copy.update.releaseNotes}
        </Button>
        <Button
          variant="ghost"
          onclick={() => {
            appState.updateDismissed = true;
          }}
        >
          {copy.update.later}
        </Button>
      </div>
    {/if}
  </section>
{/if}
