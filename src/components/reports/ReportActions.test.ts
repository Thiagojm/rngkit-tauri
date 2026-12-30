import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import { copy } from '../../copy';
import { appState } from '../../state/app-state.svelte';
import ReportsPage from '../../pages/ReportsPage.svelte';

describe('ReportActions', () => {
  it('hides the open actions until a report exists', () => {
    appState.applyScenario('reportsPreview');
    render(ReportsPage);
    expect(screen.queryByRole('button', { name: copy.openReport })).toBeNull();
    expect(
      screen.queryByRole('button', { name: copy.openContainingFolder }),
    ).toBeNull();
  });

  it('shows one shared reason while file jobs are blocked', () => {
    appState.applyScenario('reportsConflict');
    appState.backendSnapshot.fileJob = 'combining';
    render(ReportsPage);
    for (const name of [
      copy.generateReport,
      copy.openReport,
      copy.openContainingFolder,
      copy.openWorkingFolder,
      copy.chooseAnotherInput,
    ]) {
      const button = screen.getByRole('button', { name });
      expect(button).toHaveProperty('disabled', true);
      expect(button.getAttribute('aria-describedby')).toBe('file-job-note');
    }
    expect(screen.getAllByText('A file job is already running.')).toHaveLength(
      1,
    );
  });

  it('opens the Cancel/Replace dialog instead of generating over a conflict', async () => {
    appState.applyScenario('reportsConflict');
    render(ReportsPage);
    await fireEvent.click(
      screen.getByRole('button', { name: copy.generateReport }),
    );
    expect(
      screen.getByRole('heading', { name: copy.replaceTitle }),
    ).toBeTruthy();
    await fireEvent.click(screen.getByRole('button', { name: copy.cancel }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(appState.snapshot.reports.reportReady).toBe(true);
  });
});
