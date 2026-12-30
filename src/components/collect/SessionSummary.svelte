<script lang="ts">
  import { copy } from '../../copy';
  import { appState } from '../../state/app-state.svelte';

  const stem = $derived(appState.snapshot.collection.sessionStem);
</script>

{#if stem}
  <dl class="px-4 pb-4 text-sm">
    <dt class="text-text-muted">{copy.sessionName}</dt>
    <dd class="break-all font-mono">{stem}</dd>
  </dl>
{/if}
