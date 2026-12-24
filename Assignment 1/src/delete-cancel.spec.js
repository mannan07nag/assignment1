import { test, expect } from '@playwright/test';

let id;

// Before each test: create a bookmark just for this test
test.beforeEach(async ({ request }) => {
  const response = await request.post('/api/bookmarks', {
    data: { url: `https://example.com/tc12-${Date.now()}`, title: 'TC12 Delete Check', tags: [] },
  });
  expect(response.status()).toBe(201);
  id = (await response.json()).id;
});

// After each test: remove it if it is still there
test.afterEach(async ({ request }) => {
  await request.delete(`/api/bookmarks/${id}`);
});

async function checkBookmarkIsKept(page, request, closeDialog) {
  const deleteRequests = [];
  page.on('request', (r) => {
    if (r.method() === 'DELETE') deleteRequests.push(r.url());
  });

  await page.goto('/');
  const card = page.getByTestId(`bookmark-${id}`);
    await card.getByRole('button', { name: /^delete/i }).click();

  const cancel = page.getByRole('button', { name: /cancel/i });
  await expect(cancel).toBeVisible();
  await closeDialog(cancel);
  await expect(cancel).toBeHidden();

  await page.reload();
  expect.soft(deleteRequests, 'no delete request should be sent').toEqual([]);
  const saved = await request.get(`/api/bookmarks/${id}`);
  expect.soft(saved.status(), 'bookmark should still be saved').toBe(200);
  await expect(card, 'bookmark should still be on the page').toBeVisible();
}

test('TC-12 UI: Cancel keeps the bookmark', async ({ page, request }) => {
  await checkBookmarkIsKept(page, request, (cancel) => cancel.click());
});

test('TC-12 UI: Escape keeps the bookmark', async ({ page, request }) => {
  await checkBookmarkIsKept(page, request, () => page.keyboard.press('Escape'));
});