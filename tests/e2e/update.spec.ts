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

test('Start and the update check stay in view while a long page scrolls', async ({
  page,
}) => {
  await installIpcMock(page, {
    ...MOCK_SCENARIOS.ready,
    update: {
      currentVersion: '0.2.0',
      availableVersion: null,
      phase: 'upToDate',
    },
  });
  await page.setViewportSize(VIEWPORTS.min);
  await page.goto('/');
  await expect(
    page.getByRole('button', { name: copy.start, exact: true }),
  ).toBeInViewport({ ratio: 1 });
  const nav = page.getByRole('navigation', { name: copy.primaryNav });
  await nav.getByRole('button', { name: copy.destinations.help }).click();
  const check = nav.getByRole('button', { name: copy.update.check });
  await expect(check).toBeInViewport({ ratio: 1 });
  await page.getByRole('link', { name: copy.update.heading }).click();
  await expect(check).toBeInViewport({ ratio: 1 });
  await nav.getByRole('button', { name: copy.destinations.reports }).click();
  await expect(
    page.getByRole('heading', { name: copy.destinations.reports }),
  ).toBeInViewport({ ratio: 1 });
});

test('a field focused by keyboard is not covered by the pinned Start', async ({
  page,
}) => {
  await installIpcMock(page, 'ready');
  await page.setViewportSize(VIEWPORTS.min);
  await page.goto('/');
  await page.getByLabel(copy.sampleInterval).focus();
  for (const name of [copy.chooseFolder, copy.openWorkingFolder]) {
    const button = page.getByRole('button', { name });
    while (!(await button.evaluate((el) => el === document.activeElement))) {
      await page.keyboard.press('Tab');
    }
    const field = (await button.boundingBox())!;
    const start = (await page
      .getByRole('button', { name: copy.start, exact: true })
      .boundingBox())!;
    expect(field.y + field.height).toBeLessThanOrEqual(start.y);
  }
});
