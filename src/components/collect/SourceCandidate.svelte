<script lang="ts">
  import { candidateLabel } from '../../state/controls';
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
</script>

<label
  class="flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm has-checked:border-action has-checked:bg-action-soft has-checked:font-medium has-enabled:cursor-pointer has-enabled:hover:border-action"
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
  {candidateLabel(candidate)}
</label>
