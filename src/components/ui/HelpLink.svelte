<script lang="ts">
  import { copy } from '../../copy';
  import { appState } from '../../state/app-state.svelte';
  import Button from './Button.svelte';
  import Icon from './Icon.svelte';

  let { topic }: { topic: string } = $props();
</script>

<Button variant="ghost" onclick={() => appState.openHelp(topic)}>
  <Icon name="help" />
  {copy.howItWorks}
</Button>
