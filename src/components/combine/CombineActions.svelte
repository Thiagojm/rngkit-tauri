<script lang="ts">
  import { copy } from '../../copy';
  import { appState } from '../../state/app-state.svelte';
  import Button from '../ui/Button.svelte';
  import Icon from '../ui/Icon.svelte';

  const controls = $derived(appState.controls);
</script>

<div class="flex flex-wrap gap-2">
  <Button
    disabled={!controls.combine.enabled}
    describedBy="file-job-note"
    onclick={() => appState.chooseCsvInputs()}
  >
    <Icon name="plus" />
    {copy.chooseCsvInputs}
  </Button>
  <Button
    variant="ghost"
    disabled={!controls.combine.enabled}
    describedBy="file-job-note"
    onclick={() => appState.clearCombineInputs()}
  >
    {copy.clearCombineInputs}
  </Button>
</div>
