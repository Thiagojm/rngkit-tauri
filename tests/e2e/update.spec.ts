import { expect, test } from '@playwright/test';
import { copy } from '../../src/copy';
import type { AppSnapshot } from '../../src/ipc/types';
import { MOCK_SCENARIOS } from '../../src/state/mock-scenarios';
import { VIEWPORTS, installIpcMock } from './ipc-mock';

const withUpdate = (
  scenario: 'ready' | 'collecting',
  phase: AppSnapshot['update']['phase'],
): AppSnapshot => ({
  ...MOCK_SCENARIOS[scenario],
  update: { currentVersion: '0.2.0', availableVersion: '0.2.1', phase },
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`update banner fits the minimum window and works by keyboard (${colorScheme})`, async ({
    page,
  }, testInfo) => {
    await installIpcMock(page, withUpdate('ready', 'available'), {
      install_update: withUpdate('ready', 'installFailed'),
    });
    await page.emulateMedia({ colorScheme });
    await page.setViewportSize(VIEWPORTS.min);
    await page.goto('/');

    const banner = page.getByTestId('update-banner');
    await expect(banner).toBeVisible();
    await testInfo.attach('banner', {
      body: await page.screenshot(),
      contentType: 'image/png',
    });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      ),
    ).toBeLessThanOrEqual(0);

    await banner.getByRole('button', { name: copy.update.install }).focus();
    await page.keyboard.press('Enter');
    await expect(banner.getByText(copy.update.failed)).toBeVisible();

    await banner.getByRole('button', { name: copy.update.later }).focus();
    await page.keyboard.press('Enter');
    await expect(banner).toBeHidden();
  });
}

test('update waits for the session, with a linked reason', async ({ page }) => {
  await installIpcMock(page, withUpdate('collecting', 'available'));
  await page.goto('/');
  const install = page.getByRole('button', { name: copy.update.install });
  await expect(install).toBeDisabled();
  await expect(install).toHaveAccessibleDescription(
    'You can update after the session ends.',
  );
});
