import { test, expect } from '@playwright/test';

const API = '/api/bookmarks';

// ---------- Helpers ----------

// A new example.com address each time, so tests never clash
const uniqueUrl = (name) => `https://example.com/${name}-${Date.now()}`;

// The form fields and buttons, found by the labels a user sees
const form = (page) => ({
  url: page.getByRole('textbox', { name: /^URL/ }),
  title: page.getByRole('textbox', { name: /^Title/ }),
  tags: page.getByRole('textbox', { name: /^Tags/ }),
  save: page.locator('#bookmark-form').getByRole('button', { name: /^Save/ }),
  cancelEdit: page.getByRole('button', { name: 'Cancel edit' }),
  error: page.locator('#bookmark-form').getByRole('alert'),
});

const allBookmarks = async (request) => (await (await request.get(API)).json()).bookmarks;
const getOne = async (request, id) => (await request.get(`${API}/${id}`)).json();

// Add a bookmark through the API, ready for a test to use
async function addByApi(request, data) {
  const response = await request.post(API, { data });
  expect(response.status()).toBe(201);
  const { id } = await response.json();
  return getOne(request, id);
}

// Wait until a bookmark with this URL is saved, then return it
async function waitUntilSaved(request, url) {
  let found;
  await expect(async () => {
    found = (await allBookmarks(request)).find((b) => b.url === url);
    expect(found, `${url} should be saved`).toBeTruthy();
  }).toPass({ timeout: 5000 });
  return found;
}

// Check WHICH bookmarks are on the page. Order is checked in list-order.spec.js
async function expectShown(page, ids) {
  await expect.poll(async () => {
    const cards = page.getByTestId(/^bookmark-\d+$/);
    const names = await cards.evaluateAll((els) => els.map((el) => el.dataset.testid));
    return names.map((name) => Number(name.replace('bookmark-', ''))).sort((a, b) => a - b);
  }).toEqual(ids);
}

async function findBookmarks(page, { search = '', tag = '' }) {
  await page.getByLabel('Search title or URL').fill(search);
  await page.getByLabel('Filter by tag').fill(tag);
  await page.getByRole('button', { name: 'Apply', exact: true }).click();
}

const clearFilters = (page) => page.getByRole('button', { name: 'Clear', exact: true }).click();
const original20 = Array.from({ length: 20 }, (_, i) => i + 1);

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expectShown(page, original20);
});

// After each test: remove everything except the 20 original bookmarks
test.afterEach(async ({ request }) => {
  for (const { id } of await allBookmarks(request)) {
    if (id > 20) await request.delete(`${API}/${id}`);
  }
});

// ---------- Adding ----------

test('TC-01 UI: add a bookmark with a title and two tags', async ({ page, request }) => {
  const url = uniqueUrl('tc01');
  await form(page).url.fill(url);
  await form(page).title.fill('TC01 Notes');
  await form(page).tags.fill('Alpha, Beta');
  await form(page).save.click();

  const saved = await waitUntilSaved(request, url);
  expect(saved.title).toBe('TC01 Notes');
  expect([...saved.tags].sort()).toEqual(['alpha', 'beta']);

  const card = page.getByTestId(`bookmark-${saved.id}`);
  await expect(card.getByText('TC01 Notes', { exact: true })).toBeVisible();
  await expect(card.getByText('alpha', { exact: true })).toBeVisible();
  await expect(card.getByText('beta', { exact: true })).toBeVisible();
});

test('TC-02 UI: a retrieved title is filled in and can be changed', async ({ page, request }) => {
  // This URL has a simulated title but belongs to original bookmark 2, so free it first
  const url = 'https://example.org/api-handbook';
  const original = await getOne(request, 2);
  const freed = await request.put(`${API}/2`, { data: { ...original, url: uniqueUrl('tc02') } });
  expect(freed.status()).toBe(200);

  try {
    await form(page).url.fill(url);
    await form(page).url.press('Tab');
    await expect(form(page).title).toHaveValue('API Handbook');

    await form(page).title.fill('My Handbook');
    await form(page).save.click();
    expect((await waitUntilSaved(request, url)).title).toBe('My Handbook');
  } finally {
    // Remove the new bookmark, then give bookmark 2 its own URL back
    const added = (await allBookmarks(request)).find((b) => b.url === url);
    if (added) await request.delete(`${API}/${added.id}`);
    const restored = await request.put(`${API}/2`, { data: original });
    expect(restored.status()).toBe(200);
  }
});

test('TC-03 UI: a bookmark can be saved when no title is found', async ({ page, request }) => {
  const url = 'https://example.com/title-unavailable';
  await form(page).url.fill(url);
  await form(page).url.press('Tab');
  await expect(
    page.getByText('Page title unavailable. You can enter a title yourself.', { exact: true }).first(),
  ).toBeVisible();

  await form(page).save.click();
  const saved = await waitUntilSaved(request, url);
  expect(saved.title).toBe('');
  // With no title, the URL is used as the bookmark's heading
  await expect(page.getByTestId(`bookmark-${saved.id}`).getByRole('heading')).toHaveText(url);
});

test('TC-15 UI: an empty URL is rejected', async ({ page, request }) => {
  await form(page).save.click();
  await expect(form(page).error).toContainText('valid HTTP or HTTPS URL');
  expect(await allBookmarks(request)).toHaveLength(20);
});

test('TC-25 UI: a duplicate URL is rejected', async ({ page, request }) => {
  await form(page).url.fill('https://example.com/qa-guide');
  await form(page).title.fill('Copy');
  await form(page).save.click();
  await expect(form(page).error).toContainText('already saved');
  expect(await allBookmarks(request)).toHaveLength(20);
});

// ---------- Finding ----------

test('TC-06 UI: filter by tag, then clear the filter', async ({ page }) => {
  await findBookmarks(page, { tag: 'api' });
  await expectShown(page, [2, 6, 12, 19]);
  await clearFilters(page);
  await expectShown(page, original20);
});

test('TC-07 UI: search finds a title in any letter case', async ({ page }) => {
  await findBookmarks(page, { search: 'SQLITE' });
  await expectShown(page, [8]);
});

test('TC-07 UI: search finds a bookmark by its URL', async ({ page }) => {
  await findBookmarks(page, { search: 'sql-practice' });
  await expectShown(page, [8]);
});

test('TC-08 UI: search and tag filter work together', async ({ page }) => {
  // These three have "design" in both title and URL, so DEF-02 does not affect this test
  await findBookmarks(page, { search: 'design' });
  await expectShown(page, [3, 5, 18]);
  await findBookmarks(page, { search: 'design', tag: 'learning' });
  await expectShown(page, [3, 5]);
});

test('TC-09 UI: no results shows a message, and Clear brings the list back', async ({ page }) => {
  await findBookmarks(page, { search: 'zzz-no-match' });
  await expect(page.getByRole('heading', { name: 'No matching bookmarks' })).toBeVisible();
  await expectShown(page, []);
  await clearFilters(page);
  await expectShown(page, original20);
});

// ---------- Editing and deleting ----------

async function openEdit(page, request, name) {
  const bookmark = await addByApi(request, { url: uniqueUrl(name), title: `${name} before`, tags: ['old'] });
  await page.reload();
  const card = page.getByTestId(`bookmark-${bookmark.id}`);
  await card.getByRole('button', { name: /^Edit/ }).click();
  await expect(form(page).url).toHaveValue(bookmark.url);
  return { bookmark, card };
}

test('TC-10 UI: an edited title is still there after a refresh', async ({ page, request }) => {
  const { bookmark, card } = await openEdit(page, request, 'tc10');
  await form(page).title.fill('tc10 after');
  const reply = page.waitForResponse((r) => r.request().method() === 'PUT');
  await form(page).save.click();
  expect((await reply).status()).toBe(200);

  await page.reload();
  await expect(card).toBeVisible();
  await expect(card).toContainText('tc10 after');
  expect((await getOne(request, bookmark.id)).title).toBe('tc10 after');
});

test('TC-11 UI: an edit with an invalid URL is rejected', async ({ page, request }) => {
  const { bookmark } = await openEdit(page, request, 'tc11');
  await form(page).url.fill('ftp://example.com/file');
  await form(page).save.click();
  await expect(form(page).error).toContainText('valid HTTP or HTTPS URL');
  expect(await getOne(request, bookmark.id)).toEqual(bookmark);
});

test('TC-19 UI: cancelling an edit changes nothing', async ({ page, request }) => {
  const { bookmark, card } = await openEdit(page, request, 'tc19');
  await form(page).url.fill(uniqueUrl('tc19-changed'));
  await form(page).title.fill('tc19 after');
  await form(page).tags.fill('new');
  await form(page).cancelEdit.click();
  await expect(form(page).cancelEdit).toBeHidden();

  await page.reload();
  await expect(card).toContainText('tc19 before');
  expect(await getOne(request, bookmark.id)).toEqual(bookmark);
});

test('TC-13 UI: confirming the delete removes the bookmark', async ({ page, request }) => {
  const bookmark = await addByApi(request, { url: uniqueUrl('tc13'), title: 'tc13 remove', tags: [] });
  await page.reload();
  const card = page.getByTestId(`bookmark-${bookmark.id}`);
  await card.getByRole('button', { name: /^Delete/ }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Delete bookmark' }).click();

  await expect(card).toHaveCount(0);
  await expectShown(page, original20);
  expect((await request.get(`${API}/${bookmark.id}`)).status()).toBe(404);
});
