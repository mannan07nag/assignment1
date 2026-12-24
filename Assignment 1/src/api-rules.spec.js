import { test, expect } from '@playwright/test';

const API = '/api/bookmarks';
let createdIds = [];

// A new example.com address each time, so tests never clash
const uniqueUrl = (name) => `https://example.com/${name}-${Date.now()}`;

// Send a new bookmark and remember its ID for clean-up
async function add(request, data) {
  const response = await request.post(API, { data });
  if (response.status() === 201) createdIds.push((await response.json()).id);
  return response;
}

// Add a bookmark that must succeed, and return it
async function addOk(request, data) {
  const response = await add(request, data);
  expect(response.status()).toBe(201);
  return response.json();
}

const getOne = async (request, id) => (await request.get(`${API}/${id}`)).json();

const listIds = async (request, query = '') => {
  const response = await request.get(API + query);
  expect(response.status()).toBe(200);
  return (await response.json()).bookmarks.map((b) => b.id);
};

// These tests check WHICH bookmarks are found. Order is checked in list-order.spec.js
const sorted = (ids) => [...ids].sort((a, b) => a - b);

// After each test: remove everything the test added
test.afterEach(async ({ request }) => {
  for (const id of createdIds) await request.delete(`${API}/${id}`);
  createdIds = [];
});

test('TC-04 API: tags are trimmed, lowercased and deduplicated', async ({ request }) => {
  const { id } = await addOk(request, {
    url: uniqueUrl('tc04'),
    title: 'TC04 Tags',
    tags: [' QA ', 'qa', 'Learning', '', '  '],
  });
  const saved = await getOne(request, id);
  expect([...saved.tags].sort()).toEqual(['learning', 'qa']);
});

test('TC-07 API: search finds a bookmark by its URL', async ({ request }) => {
  expect(await listIds(request, '?q=sql-practice')).toEqual([8]);
});

test('TC-10 API: edit saves new values and keeps ID, date and position', async ({ request }) => {
  const original = await addOk(request, { url: uniqueUrl('tc10-a'), title: 'TC10 Before', tags: ['old'] });
  await addOk(request, { url: uniqueUrl('tc10-b'), title: 'TC10 Other', tags: [] });
  const orderBefore = await listIds(request);

  const changes = { url: uniqueUrl('tc10-edited'), title: 'TC10 After', tags: ['edited'] };
  const response = await request.put(`${API}/${original.id}`, { data: changes });
  expect(response.status()).toBe(200);

  expect(await getOne(request, original.id)).toEqual({
    id: original.id,
    createdAt: original.createdAt,
    ...changes,
  });
  expect(await listIds(request)).toEqual(orderBefore);
});

test('TC-16 API: invalid URLs are rejected and not saved', async ({ request }) => {
  const before = await listIds(request);
  const badUrls = ['', 'not-a-url', 'ftp://example.com/x', 'https://', 'https://example.com/a b', 123, undefined];

  for (const url of badUrls) {
    const label = `URL value: ${JSON.stringify(url)}`;
    const response = await add(request, { url, title: 'TC16 Invalid', tags: [] });
    expect.soft(response.status(), label).toBe(400);
    const body = await response.json();
    expect.soft(body.error?.code, label).toBe('VALIDATION_ERROR');
    expect.soft(body.error?.message, label).toBeTruthy();
  }
  expect(await listIds(request)).toEqual(before);
});

test('TC-17 API: a duplicate URL is rejected and not saved', async ({ request }) => {
  const url = uniqueUrl('tc17');
  await addOk(request, { url, title: 'TC17 First', tags: [] });
  const before = await listIds(request);

  const response = await add(request, { url: `  ${url}  `, title: 'TC17 Copy', tags: [] });
  expect(response.status()).toBe(409);
  expect((await response.json()).error.code).toBe('DUPLICATE_URL');
  expect(await listIds(request)).toEqual(before);
});

test('TC-21 API: only an exact URL match counts as a duplicate', async ({ request }) => {
  const url = uniqueUrl('tc21');
  const first = await addOk(request, { url, title: 'TC21 First', tags: [] });

  const withSlash = await add(request, { url: `${url}/`, title: 'TC21 Slash', tags: [] });
  expect.soft(withSlash.status(), 'extra slash is a different URL').toBe(201);
  const upperCase = await add(request, { url: url.replace('tc21', 'TC21'), title: 'TC21 Case', tags: [] });
  expect.soft(upperCase.status(), 'different letter case is a different URL').toBe(201);

  const ownUrl = await request.put(`${API}/${first.id}`, { data: { url, title: 'TC21 Edited', tags: [] } });
  expect.soft(ownUrl.status(), 'a bookmark can keep its own URL').toBe(200);

  const other = await addOk(request, { url: uniqueUrl('tc21-other'), title: 'TC21 Other', tags: [] });
  const takeUrl = await request.put(`${API}/${other.id}`, { data: { url, title: 'TC21 Taken', tags: [] } });
  expect.soft(takeUrl.status(), 'an edit cannot take another URL').toBe(409);
  expect((await getOne(request, other.id)).url).toBe(other.url);
});

test('TC-24 API: a deleted bookmark is gone', async ({ request }) => {
  const { id } = await addOk(request, { url: uniqueUrl('tc24'), title: 'TC24 Remove', tags: [] });

  const removed = await request.delete(`${API}/${id}`);
  expect(removed.status()).toBe(204);
  expect(await removed.text()).toBe('');

  const read = await request.get(`${API}/${id}`);
  expect(read.status()).toBe(404);
  expect((await read.json()).error.code).toBe('NOT_FOUND');
  expect((await request.delete(`${API}/${id}`)).status()).toBe(404);
});

test('TC-26 API: tag filter is exact, ignores case and combines with search', async ({ request }) => {
  expect.soft(sorted(await listIds(request, '?tag=%20API%20')), 'tag API').toEqual([2, 6, 12, 19]);
  expect.soft(await listIds(request, '?tag=ap'), 'part of a tag').toEqual([]);
  expect.soft(await listIds(request, '?q=GUIDE&tag=QA'), 'search and tag').toEqual([1]);

  const repeated = await request.get(`${API}?q=a&q=b`);
  expect(repeated.status()).toBe(400);
  expect((await repeated.json()).error.code).toBe('VALIDATION_ERROR');
});
