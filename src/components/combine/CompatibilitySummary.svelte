<script lang="ts">
  import { copy } from '../../copy';
  import { appState } from '../../state/app-state.svelte';
  import Button from '../ui/Button.svelte';
  import Icon from '../ui/Icon.svelte';

  const combine = $derived(appState.snapshot.combine);
  const create = $derived(appState.controls.createDerived);
</script>

<div
  class="flex flex-wrap items-center justify-between gap-3 rounded-b-xl border-t border-border bg-surface px-4 py-3"
>
  <p
    id="combine-compatibility"
    class={[
      'flex min-w-0 flex-1 basis-64 items-start gap-2 text-sm font-medium',
      combine.compatible ? 'text-status-ready' : 'text-status-failed',
    ]}
    role="status"
  >
    <span class="mt-0.5">
      <Icon name={combine.compatible ? 'check' : 'alert'} />
    </span>
    {combine.compatible
      ? copy.combine.compatible
      : (combine.incompatibility ?? create.reason)}
  </p>
  <Button
    variant="primary"
    disabled={!create.enabled}
    describedBy={combine.compatible ? 'file-job-note' : 'combine-compatibility'}
    onclick={() => appState.createDerived()}
  >
    {copy.createDerived}
  </Button>
</div>
