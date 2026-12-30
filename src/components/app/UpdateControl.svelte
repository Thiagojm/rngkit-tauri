<script lang="ts">
  import { tick } from 'svelte';
  import { copy } from '../../copy';
  import { appState } from '../../state/app-state.svelte';
  import Button from '../ui/Button.svelte';
  import Icon from '../ui/Icon.svelte';

  const update = $derived(appState.snapshot.update);
  const result = $derived(
    update.phase === 'checking'
      ? copy.update.checking
      : update.phase === 'upToDate'
        ? copy.update.upToDate
        : update.phase === 'checkFailed' && appState.updateCheckRequested
          ? copy.update.checkFailed
          : '',
  );

  /** Installing closes the app, so this only leads to the banner's choices. */
  async function showBanner(): Promise<void> {
    appState.updateDismissed = false;
    await tick();
    document.getElementById('update-banner')?.focus();
  }
</script>

<div class="flex flex-col gap-2 border-t border-border pt-3">
  <p class="px-1 text-sm text-text-muted">
    {copy.update.version(update.currentVersion)}
  </p>
  {#if update.availableVersion}
    <Button variant="primary" wide onclick={showBanner}>
      <Icon name="download" />
      {copy.update.show(update.availableVersion)}
    </Button>
  {:else}
    <Button
      wide
      disabled={['idle', 'checking'].includes(update.phase)}
      disabledReason={update.phase === 'idle' ? copy.update.unsupported : ''}
      onclick={() => appState.checkForUpdate(true)}
    >
      <Icon name="refresh" />
      {copy.update.check}
    </Button>
  {/if}
  <p class="px-1 text-xs text-text-muted" aria-live="polite">{result}</p>
</div>
