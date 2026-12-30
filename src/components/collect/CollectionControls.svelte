<script lang="ts">
  import { copy } from '../../copy';
  import { appState } from '../../state/app-state.svelte';
  import Button from '../ui/Button.svelte';
  import Icon from '../ui/Icon.svelte';

  let {
    onStart,
    submitting = false,
  }: { onStart: () => void; submitting?: boolean } = $props();

  const controls = $derived(appState.controls);
</script>

{#if controls.showStart}
  <Button
    variant="primary"
    wide
    disabled={!controls.start.enabled || submitting}
    disabledReason={controls.start.reason}
    onclick={onStart}
  >
    <Icon name="play" />
    {copy.start}
  </Button>
{/if}
{#if controls.showStop}
  <Button
    variant="stop"
    wide
    disabled={!controls.stop.enabled}
    disabledReason={controls.stop.reason}
    onclick={() => appState.stopCollection()}
  >
    <span aria-hidden="true">■</span>
    {copy.stop}
  </Button>
{/if}

{#if controls.showTerminalActions}
  <div class="flex flex-wrap gap-2">
    <Button
      disabled={!controls.openSessionFolder.enabled}
      disabledReason={controls.openSessionFolder.reason}
      onclick={() => appState.openSessionFolder()}
    >
      {copy.openSessionFolder}
    </Button>
    <Button
      variant="primary"
      disabled={!controls.startAnother.enabled}
      disabledReason={controls.startAnother.reason}
      onclick={() => appState.startAnotherSession()}
    >
      {copy.startAnother}
    </Button>
  </div>
{/if}
