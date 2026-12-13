import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createThreadsPublisher } from '../../../src/providers/threads/publish.ts';
import { OperationError } from '../../../src/lib/operation-error.ts';

const environment = {
  THREADS_ACCESS_TOKEN: 'test-token',
  THREADS_ID: 'test-app-id',
  THREADS_SECRET_KEY: 'test-app-secret',
};

test('publishes a single image and verifies the returned post', async () => {
  const requests: Array<{ path: string; method: string; params: Record<string, string> }> = [];
  const publisher = createThreadsPublisher(environment, {
    waitForMedia: async () => {},
    fetchImpl: async (input, init) => {
      const url = input instanceof URL ? input : new URL(input);
      const params =
        init?.method === 'POST'
          ? Object.fromEntries((init.body as URLSearchParams).entries())
          : Object.fromEntries(url.searchParams.entries());
      requests.push({ path: url.pathname, method: init?.method ?? 'GET', params });
      if (url.pathname === '/v1.0/me')
        return {
          ok: true,
          status: 200,
          json: async () => ({ id: '29356253977371924', username: 'from.minhanh' }),
        };
      if (url.pathname === '/v1.0/29356253977371924/threads')
        return { ok: true, status: 200, json: async () => ({ id: 'container-1' }) };
      if (url.pathname === '/v1.0/29356253977371924/threads_publish')
        return { ok: true, status: 200, json: async () => ({ id: 'post-1' }) };
      if (url.pathname === '/v1.0/post-1')
        return {
          ok: true,
          status: 200,
          json: async () => ({
            id: 'post-1',
            media_type: 'IMAGE',
            permalink: 'https://www.threads.com/@from.minhanh/post/post-1',
            username: 'from.minhanh',
          }),
        };
      assert.fail(`unexpected request: ${url.pathname}`);
    },
  });

  const result = await publisher.publish({
    mediaType: 'IMAGE',
    imageUrl: 'https://cdn.example.test/image.jpg',
    text: 'A public caption',
  });

  assert.deepEqual(result, {
    profileId: '29356253977371924',
    containerId: 'container-1',
    childContainerIds: [],
    postId: 'post-1',
    verification: {
      id: 'post-1',
      mediaType: 'IMAGE',
      permalink: 'https://www.threads.com/@from.minhanh/post/post-1',
      username: 'from.minhanh',
    },
  });
  assert.deepEqual(requests[1]?.params, {
    media_type: 'IMAGE',
    image_url: 'https://cdn.example.test/image.jpg',
    text: 'A public caption',
    access_token: 'test-token',
  });
  assert.deepEqual(requests[2]?.params, {
    creation_id: 'container-1',
    access_token: 'test-token',
  });
});

test('publishes a carousel with child containers and an AI disclosure on the parent', async () => {
  const requests: Array<{ path: string; params: Record<string, string> }> = [];
  let containerSequence = 0;
  const publisher = createThreadsPublisher(environment, {
    waitForMedia: async () => {},
    fetchImpl: async (input, init) => {
      const url = input instanceof URL ? input : new URL(input);
      const params =
        init?.method === 'POST'
          ? Object.fromEntries((init.body as URLSearchParams).entries())
          : Object.fromEntries(url.searchParams.entries());
      requests.push({ path: url.pathname, params });
      if (url.pathname === '/v1.0/me')
        return { ok: true, status: 200, json: async () => ({ id: 'profile-1' }) };
      if (url.pathname === '/v1.0/profile-1/threads') {
        containerSequence += 1;
        return {
          ok: true,
          status: 200,
          json: async () => ({ id: `container-${containerSequence}` }),
        };
      }
      if (url.pathname === '/v1.0/profile-1/threads_publish')
        return { ok: true, status: 200, json: async () => ({ id: 'post-1' }) };
      if (url.pathname === '/v1.0/post-1')
        return { ok: true, status: 200, json: async () => ({ id: 'post-1' }) };
      assert.fail(`unexpected request: ${url.pathname}`);
    },
  });

  const result = await publisher.publish({
    mediaType: 'CAROUSEL',
    imageUrls: [
      'https://cdn.example.test/one.jpg',
      'https://cdn.example.test/two.jpg',
      'https://cdn.example.test/three.jpg',
    ],
    text: 'Carousel caption',
    isMadeWithAi: true,
  });

  assert.deepEqual(result.childContainerIds, ['container-1', 'container-2', 'container-3']);
  assert.equal(result.containerId, 'container-4');
  assert.deepEqual(requests[4]?.params, {
    media_type: 'CAROUSEL',
    children: 'container-1,container-2,container-3',
    text: 'Carousel caption',
    is_made_with_ai: 'true',
    access_token: 'test-token',
  });
});

test('maps authentication failures and invalid remote output to controlled errors', async () => {
  const authPublisher = createThreadsPublisher(environment, {
    fetchImpl: async () => ({
      ok: false,
      status: 401,
      json: async () => ({ error: { message: 'invalid token' } }),
    }),
  });
  await assert.rejects(
    authPublisher.publish({ mediaType: 'TEXT', text: 'Hello' }),
    (error) =>
      error instanceof OperationError &&
      error.code === 'PROVIDER_AUTH' &&
      error.message.includes('access token'),
  );

  const invalidPublisher = createThreadsPublisher(environment, {
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      json: async () => ({ unexpected: true }),
    }),
  });
  await assert.rejects(
    invalidPublisher.publish({ mediaType: 'TEXT', text: 'Hello' }),
    (error) => error instanceof OperationError && error.code === 'PROVIDER_INVALID_OUTPUT',
  );
});
