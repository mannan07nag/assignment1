import { test, expect } from '@playwright/test';

// FR03: newest first, so the 20 original bookmarks should be 20, 19, ... 1
const newestFirst = Array.from({ length: 20 }, (_, i) => 20 - i);

test('TC-05 API: bookmarks are returned newest first', async ({ request }) => {
  const response = await request.get('/api/bookmarks');
  expect(response.status()).toBe(200);

  const { bookmarks } = await response.json();
  expect(bookmarks.map((b) => b.id)).toEqual(newestFirst);
});

test('TC-05 UI: bookmarks are shown newest first', async ({ page }) => {
  await page.goto('/');

  const cards = page.getByTestId(/^bookmark-\d+$/);
  await expect(cards).toHaveCount(20);

  const names = await cards.evaluateAll((els) => els.map((el) => el.dataset.testid));
  expect(names).toEqual(newestFirst.map((id) => `bookmark-${id}`));
});