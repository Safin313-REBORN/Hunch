import { expect, test } from '@playwright/test';

test('create experiment -> log days -> see verdict', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Don't guess what works for you/i })).toBeVisible();

  await page.getByRole('link', { name: 'Test a hunch' }).click();
  await expect(page).toHaveURL(/\/wizard/);

  // Step 1
  await page.locator('#wiz-q').fill('Does a short walk after lunch boost my energy?');
  await page.getByRole('button', { name: /Next: what you'll change/i }).click();

  // Step 2: select 14 days (default), fill behaviors
  await page.locator('#chg').fill('Walk 15 minutes after lunch');
  await page.locator('#usual').fill('Stay at my desk');
  await page.getByRole('button', { name: /Next: how you'll measure/i }).click();

  // Step 3
  await page.locator('#measure').fill('Afternoon energy');
  await page.getByRole('button', { name: /Next: your schedule/i }).click();

  // Step 4: shuffle again & start
  await page.getByRole('button', { name: 'Shuffle again' }).click();
  await page.getByRole('button', { name: 'Start experiment' }).click();
  await expect(page).toHaveURL(/\/checkin\//);

  // Log 10 active days via dots
  const dots = page.locator('.chk-dot');
  const dotCount = await dots.count();
  let logged = 0;
  for (let i = 0; i < dotCount && logged < 10; i++) {
    const dot = dots.nth(i);
    const label = await dot.getAttribute('aria-label');
    if (label && label.includes('rest day')) continue;
    await dot.click();
    const isTest = label?.includes('test day');
    await page.getByRole('button', { name: isTest ? '5' : '2', exact: true }).click();
    await page.getByRole('button', { name: /check-in/i }).click();
    logged++;
  }

  await page.getByRole('link', { name: 'See verdict' }).click();
  await expect(page).toHaveURL(/\/verdict\//);
  await expect(page.getByText('Does a short walk after lunch boost my energy?')).toBeVisible();
  await expect(page.getByText(/^(Probably helps|Not sure yet|No clear effect|Probably hurts)$/)).toBeVisible();
  await expect(page.getByText('Not medical advice.')).toBeVisible();
});

test('demo result and 390px mobile layout have no horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const landingOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  expect(landingOverflow).toBe(false);

  await page.getByRole('button', { name: 'See a finished result' }).click();
  await expect(page).toHaveURL(/\/verdict\/demo-phone-free/);
  await expect(page.getByText('Probably helps', { exact: true })).toBeVisible();

  const verdictOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  expect(verdictOverflow).toBe(false);

  // Open Hunch Helper chatbot and verify live-context answer
  await page.getByRole('button', { name: 'Ask Hunch' }).click();
  await expect(page.getByRole('dialog', { name: 'Hunch Helper chat' })).toBeVisible();
  await page.getByRole('button', { name: 'Explain my verdict' }).click();
  await expect(page.locator('.hh-log')).toContainText('Probably helps');
});

test('all routes render cleanly at 390px mobile with no console errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));

  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of ['/', '/wizard', '/checkin', '/verdict', '/experiments', '/how-we-know', '/privacy', '/terms', '/cookies', '/nonexistent-404']) {
    await page.goto(route);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflow, `Overflow on ${route}`).toBe(false);
  }
  expect(errors).toEqual([]);
});
