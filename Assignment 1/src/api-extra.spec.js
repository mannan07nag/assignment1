import { test, expect } from '@playwright/test';

const API = '/api/bookmarks';
const LIMIT = 32 * 1024; // API.md: the request body limit is 32 KiB

const allBookmarks = async (request) => (await (await request.get(API)).json()).bookmarks;
const getOne = async (request, id) => (await request.get(`${API}/${id}`)).json();

// Build a valid request that is an exact number of bytes long, using a long title
function bodyOfSize(url, bytes) {
  const empty = JSON.stringify({ url, title: '', tags: [] });
  return JSON.stringify({ url, title: 'x'.repeat(bytes - empty.length), tags: [] });
}

const send = (request, body) =>
  request.post(API, { headers: { 'Content-Type': 'application/json' }, data: Buffer.from(body) });

// After each test: remove everything except the 20 original bookmarks
test.afterEach(async ({ request }) => {
  for (const { id } of await allBookmarks(request)) {
    if (id > 20) await request.delete(`${API}/${id}`);
  }
});

test('TC-20 API: a request just under 32 KiB is accepted and one just over is rejected', async ({ request }) => {
  // Exactly 32 KiB is not tested, because API.md does not say if it is allowed
  const under = await send(request, bodyOfSize('https://example.com/tc20-under', LIMIT - 100));
  expect.soft(under.status(), 'just under the limit').toBe(201);

  const over = await send(request, bodyOfSize('https://example.com/tc20-over', LIMIT + 100));
  expect.soft(over.status(), 'just over the limit').toBe(413);
  expect.soft((await over.json()).error?.code, 'just over the limit').toBe('BODY_TOO_LARGE');

  const urls = (await allBookmarks(request)).map((b) => b.url);
  expect(urls).not.toContain('https://example.com/tc20-over');
});

test('TC-23 API: an edit with only a URL retrieves the title and clears the tags', async ({ request }) => {
  // Original bookmark 2 has a URL with a simulated title, "API Handbook"
  const original = await getOne(request, 2);
  try {
    const response = await request.put(`${API}/2`, { data: { url: original.url } });
    expect(response.status()).toBe(200);

    const saved = await getOne(request, 2);
    expect.soft(saved.tags, 'tags should be cleared').toEqual([]);
    expect.soft(saved.title, 'title should be retrieved').toBe('API Handbook');
  } finally {
    // Put bookmark 2 back as it was
    await request.put(`${API}/2`, { data: original });
  }
  expect(await getOne(request, 2)).toEqual(original);
});
