import { clearMocks, mockIPC } from '@tauri-apps/api/mocks';
import { fireEvent, render, screen } from '@testing-library/svelte';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { copy } from '../../copy';
import type { AppSnapshot } from '../../ipc/types';
import { appState } from '../../state/app-state.svelte';
import { MOCK_SCENARIOS, type ScenarioId } from '../../state/mock-scenarios';
import UpdateBanner from './UpdateBanner.svelte';
import UpdateControl from './UpdateControl.svelte';

type Update = AppSnapshot['update'];

function withUpdate(
  phase: Update['phase'],
  availableVersion: string | null = null,
  scenario: ScenarioId = 'ready',
): AppSnapshot {
  return {
    ...structuredClone(MOCK_SCENARIOS[scenario]),
    update: { currentVersion: '0.2.0', availableVersion, phase },
  };
}

/** The next answer of the one command each test expects. */
let answers: Record<string, AppSnapshot | Promise<AppSnapshot>>;

const button = (name: string) =>
  screen.getByRole<HTMLButtonElement>('button', { name });

beforeEach(() => {
  answers = {};
  Object.assign(globalThis, { isTauri: true });
  mockIPC((command) => {
    if (command in answers) return answers[command];
    throw new Error(`unexpected command ${command}`);
  });
  appState.reconcile(withUpdate('available', '0.2.1'));
});

afterEach(() => {
  clearMocks();
  Reflect.deleteProperty(globalThis, 'isTauri');
});

describe('UpdateBanner', () => {
  it('shows both versions and hides after Later', async () => {
    render(UpdateBanner);
    expect(screen.getByText(copy.update.available('0.2.1'))).toBeTruthy();
    expect(screen.getByText(/You have 0\.2\.0/)).toBeTruthy();
    await fireEvent.click(button(copy.update.later));
    expect(screen.queryByTestId('update-banner')).toBeNull();
  });

  it('cannot update during a session, and says why', () => {
    appState.reconcile(withUpdate('available', '0.2.1', 'collecting'));
    render(UpdateBanner);
    expect(button(copy.update.install).disabled).toBe(true);
    expect(screen.getByText(/after the session ends/)).toBeTruthy();
  });

  it('blocks Start and file work while installing, then offers a retry', async () => {
    let finish!: (snapshot: AppSnapshot) => void;
    answers.install_update = new Promise((resolve) => (finish = resolve));
    render(UpdateBanner);
    await fireEvent.click(button(copy.update.install));

    expect(screen.getByText(copy.update.installing('0.2.1'))).toBeTruthy();
    expect(screen.queryByRole('button')).toBeNull();
    for (const name of ['start', 'reports', 'createDerived'] as const) {
      expect(appState.controls[name].enabled).toBe(false);
    }

    finish(withUpdate('installFailed', '0.2.1'));
    expect(await screen.findByText(copy.update.failed)).toBeTruthy();
    expect(button(copy.update.retry).disabled).toBe(false);
    expect(button(copy.update.downloadPage)).toBeTruthy();
    expect(appState.controls.start.enabled).toBe(true);
  });
});

describe('update check', () => {
  it('stays silent when the startup check fails', async () => {
    answers.check_for_update = withUpdate('checkFailed');
    render(UpdateBanner);
    render(UpdateControl);
    await appState.checkForUpdate();
    expect(screen.queryByTestId('update-banner')).toBeNull();
    expect(screen.queryByText(copy.update.checkFailed)).toBeNull();
  });

  it('reports the result of a check from the menu', async () => {
    appState.reconcile(withUpdate('upToDate'));
    answers.check_for_update = withUpdate('checkFailed');
    render(UpdateControl);
    expect(screen.getByText(copy.update.upToDate)).toBeTruthy();
    await fireEvent.click(button(copy.update.check));
    expect(await screen.findByText(copy.update.checkFailed)).toBeTruthy();
  });

  it('brings back a banner hidden with Later', async () => {
    appState.updateDismissed = true;
    answers.check_for_update = withUpdate('available', '0.2.1');
    render(UpdateBanner);
    await appState.checkForUpdate(true);
    expect(await screen.findByTestId('update-banner')).toBeTruthy();
  });

  it('leads from the menu to a banner hidden with Later, without installing', async () => {
    appState.updateDismissed = true;
    render(UpdateBanner);
    render(UpdateControl);
    expect(
      screen.queryByRole('button', { name: copy.update.check }),
    ).toBeNull();
    await fireEvent.click(button(copy.update.show('0.2.1')));
    expect(document.activeElement).toBe(screen.getByTestId('update-banner'));
    expect(appState.snapshot.update.phase).toBe('available');
  });

  it('cannot run in a build that is not installed', () => {
    appState.reconcile(withUpdate('idle'));
    render(UpdateControl);
    expect(button(copy.update.check).disabled).toBe(true);
    expect(screen.getByText(copy.update.unsupported)).toBeTruthy();
  });

  it('does not undo session state that changed during the check', async () => {
    answers.check_for_update = withUpdate('upToDate');
    appState.reconcile(withUpdate('checking', null, 'collecting'));
    await appState.checkForUpdate();
    expect(appState.snapshot.collection.state).toBe('collecting');
    expect(appState.snapshot.update.phase).toBe('upToDate');
  });
});
