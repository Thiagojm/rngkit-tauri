<script lang="ts">
  import { candidateLabel } from '../../state/controls';
  import Icon from '../ui/Icon.svelte';
  import type { SourceCandidateView } from '../../state/types';

  let {
    candidate,
    selected,
    disabled,
    onSelect,
  }: {
    candidate: SourceCandidateView;
    selected: boolean;
    disabled: boolean;
    onSelect: (token: string) => void;
  } = $props();

  // USB devices, the processor, and software each get their own picture.
  const icon = $derived(
    candidate.sourceId === 'pseudo'
      ? 'code'
      : candidate.sourceId === 'rdseed'
        ? 'chip'
        : 'usb',
  );
</script>

<label
  class="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm transition-colors has-checked:border-action has-checked:bg-action-soft has-checked:font-medium has-enabled:cursor-pointer has-enabled:hover:border-action"
>
  <input
    type="radio"
    class="accent-action"
    name="entropy-source"
    value={candidate.token}
    checked={selected}
    {disabled}
    onchange={() => onSelect(candidate.token)}
  />
  <span class="min-w-0 flex-1">{candidateLabel(candidate)}</span>
  <span class="text-text-muted"><Icon name={icon} /></span>
</label>
