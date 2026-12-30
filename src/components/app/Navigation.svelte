<script lang="ts">
  import { copy } from '../../copy';
  import { appState } from '../../state/app-state.svelte';
  import { DESTINATIONS } from '../../state/types';
  import Icon from '../ui/Icon.svelte';
  import UpdateControl from './UpdateControl.svelte';

  const items = DESTINATIONS.map((id) => ({
    id,
    label: copy.destinations[id],
  }));
</script>

<nav
  class="flex w-36 shrink-0 flex-col border-r border-border bg-surface-raised px-2 narrow:w-44"
  aria-label={copy.primaryNav}
>
  <ul class="sticky top-0 flex flex-col gap-1 py-4">
    {#each items as item (item.id)}
      <li>
        <button
          type="button"
          class={[
            'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors',
            appState.destination === item.id
              ? 'bg-action-soft text-action-hover'
              : 'text-text-muted hover:bg-surface-muted hover:text-text',
          ]}
          aria-current={appState.destination === item.id ? 'page' : undefined}
          onclick={() => {
            appState.showDestination(item.id);
            document.documentElement.scrollTop = 0;
          }}
        >
          <Icon name={item.id} size="size-[1.125rem]" />
          {item.label}
        </button>
      </li>
    {/each}
  </ul>
  <div class="sticky bottom-0 mt-auto bg-surface-raised pb-3">
    <UpdateControl />
  </div>
</nav>
