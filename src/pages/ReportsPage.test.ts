import { clearMocks, mockIPC } from '@tauri-apps/api/mocks';
import { fireEvent, render, screen, waitFor } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import { copy } from '../copy';
import { MOCK_SCENARIOS } from '../state/mock-scenarios';
import { appState } from '../state/app-state.svelte';
import ReportsPage from './ReportsPage.svelte';

describe('ReportsPage', () => {
  it('offers only Choose input without a preview', () => {
    render(ReportsPage);

    expect(
      screen.queryByRole('button', { name: copy.generateReport }),
    ).toBeNull();
    expect(screen.getByText(copy.noReportInput)).toBeTruthy();
    expect(
      screen.getAllByRole('button', { name: copy.chooseReportInput }),
    ).toHaveLength(1);
  });

  it('shows progress and blocks file actions while a report is generated', async () => {
    const host = globalThis as { isTauri?: boolean };
    appState.applyScenario('reportsPreview');
    host.isTauri = true;
    let finish: ((value: unknown) => void) | undefined;
    mockIPC((cmd) => {
      expect(cmd).toBe('generate_report');
      return new Promise((resolve) => {
        finish = resolve;
      });
    });
    try {
      render(ReportsPage);
      const generate = screen.getByRole('button', {
        name: copy.generateReport,
      });
      await fireEvent.click(generate);
      expect(screen.getByRole('status').textContent).toContain(
        copy.running.generatingReport,
      );
      expect(generate).toHaveProperty('disabled', true);
      await waitFor(() => expect(finish).toBeTruthy());
      finish?.(structuredClone(MOCK_SCENARIOS.reportsConflict));
      await waitFor(() => expect(generate).toHaveProperty('disabled', false));
      expect(screen.queryByRole('status')).toBeNull();
      expect(
        screen.getByRole('button', { name: copy.openReport }),
      ).toBeTruthy();
    } finally {
      delete host.isTauri;
      clearMocks();
    }
  });

  it('shows legacy preview metadata', () => {
    appState.applyScenario('reportsPreview');
    appState.snapshot.reports.preview = {
      inputBasename: 'legacy.csv',
      reportBasename: 'legacy.xlsx',
      kindLabel: 'Legacy v3',
      origin: 'CSV only',
      source: 'TrueRNG v1/v2/v3',
      sampleBits: 16,
      intervalSeconds: 1,
      fold: null,
      status: 'Completed',
      rowCount: 1,
      warning: 'Timestamps are recorded in the CSV input.',
      conflict: false,
    };
    render(ReportsPage);
    expect(screen.getByText('Legacy v3')).toBeTruthy();
    expect(screen.getByText('CSV only')).toBeTruthy();
    expect(
      screen.getByText('Timestamps are recorded in the CSV input.'),
    ).toBeTruthy();
  });

  it('shows derived preview metadata', () => {
    appState.applyScenario('reportsPreview');
    appState.snapshot.reports.preview = {
      inputBasename: 'manifest.json',
      reportBasename: 'derived.xlsx',
      kindLabel: 'Derived bundle',
      origin: 'Concatenated legacy v3 CSV',
      source: 'TrueRNG v1/v2/v3',
      sampleBits: 16,
      intervalSeconds: 1,
      fold: null,
      status: 'Completed',
      rowCount: 4,
      warning: 'Timestamps are copied from the concatenated inputs.',
      conflict: false,
    };
    render(ReportsPage);
    expect(screen.getByText('Derived bundle')).toBeTruthy();
    expect(screen.getByText('Concatenated legacy v3 CSV')).toBeTruthy();
    expect(
      screen.getByText('Timestamps are copied from the concatenated inputs.'),
    ).toBeTruthy();
  });

  it('shows native preview metadata', () => {
    appState.applyScenario('reportsPreview');
    render(ReportsPage);
    expect(screen.getByText('Native session')).toBeTruthy();
    expect(screen.getByText(copy.inputFile)).toBeTruthy();
    expect(screen.getByText('manifest.json')).toBeTruthy();
    expect(screen.getByText(copy.reportFile)).toBeTruthy();
    expect(screen.getByText('20260822T101500_bitb_s8_i1_f0.xlsx')).toBeTruthy();
    expect(screen.getByText(copy.fold.raw)).toBeTruthy();
  });

  it('offers a Reports working-folder action without a frontend path', () => {
    render(ReportsPage);

    expect(
      screen.getByRole('button', { name: copy.openWorkingFolder }),
    ).toHaveProperty('disabled', false);
  });

  it('opens the Cancel/Replace dialog for a conflicting report', async () => {
    appState.applyScenario('reportsConflict');
    appState.destination = 'reports';
    render(ReportsPage);

    expect(screen.getByText('Native session')).toBeTruthy();
    expect(screen.getByText(copy.fold.raw)).toBeTruthy();
    expect(
      screen.getByRole('button', { name: copy.openReport }),
    ).toHaveProperty('disabled', false);

    await fireEvent.click(
      screen.getByRole('button', { name: copy.generateReport }),
    );

    expect(
      screen.getByRole('heading', { name: copy.replaceTitle }),
    ).toBeTruthy();
    expect(screen.getByRole('dialog').classList.contains('m-auto')).toBe(true);
    const cancel = screen.getByRole('button', { name: copy.cancel });
    expect(cancel).toBeTruthy();
  });
});
