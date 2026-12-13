import type { ThreadsEnvironment } from '../../config/schemas/threads-environment.ts';
import { OperationError } from '../../lib/operation-error.ts';
import {
  threadsContainerSchema,
  threadsPostSchema,
  threadsProfileSchema,
} from './schemas/publishing.ts';

type FetchImpl = (
  input: string | URL,
  init?: RequestInit,
) => Promise<{
  ok: boolean;
  status: number;
  json: () => Promise<unknown>;
}>;

export type ThreadsPublishInput =
  | { mediaType: 'TEXT'; text: string; isMadeWithAi?: boolean }
  | {
      mediaType: 'IMAGE';
      imageUrl: string;
      text?: string;
      isMadeWithAi?: boolean;
    }
  | {
      mediaType: 'CAROUSEL';
      imageUrls: string[];
      text?: string;
      isMadeWithAi?: boolean;
    };

export type ThreadsPostVerification = {
  id: string;
  mediaType?: string;
  permalink?: string;
  text?: string;
  timestamp?: string;
  username?: string;
};

export type ThreadsPublicationResult = {
  profileId: string;
  containerId: string;
  childContainerIds: string[];
  postId: string;
  verification: ThreadsPostVerification;
};

export type ThreadsPublishProgress = {
  profileId: string;
  containerId?: string;
  childContainerIds?: string[];
  postId?: string;
};

export type ThreadsPublisher = {
  publish(
    input: ThreadsPublishInput,
    options?: { onProgress?: (progress: ThreadsPublishProgress) => void | Promise<void> },
  ): Promise<ThreadsPublicationResult>;
  verify(postId: string): Promise<ThreadsPostVerification>;
};

type ThreadsPublisherOptions = {
  fetchImpl?: FetchImpl;
  waitForMedia?: (milliseconds: number) => Promise<void>;
  onProgress?: (progress: ThreadsPublishProgress) => void | Promise<void>;
};

const API_BASE = 'https://graph.threads.com/v1.0';

function providerError(status: number): OperationError {
  if (status === 401 || status === 403)
    return new OperationError(
      'PROVIDER_AUTH',
      'Threads rejected the configured access token or permission.',
    );
  if (status === 429)
    return new OperationError('PROVIDER_QUOTA', 'Threads publishing quota was reached.');
  if (status >= 400 && status < 500)
    return new OperationError(
      'PROVIDER_REJECTED',
      `Threads rejected the publishing request (HTTP ${status}).`,
    );
  return new OperationError(
    'PROVIDER_UNAVAILABLE',
    `Threads did not return a confirmed response (HTTP ${status}).`,
  );
}

function validateText(text: string) {
  if (!text.trim() || new TextEncoder().encode(text).length > 500)
    throw new OperationError('INVALID_INPUT', 'Threads text must contain 1–500 characters.');
}

function validateImageUrl(imageUrl: string) {
  let url: URL;
  try {
    url = new URL(imageUrl);
  } catch {
    throw new OperationError('INVALID_INPUT', 'Threads image URL is invalid.');
  }
  if (url.protocol !== 'https:')
    throw new OperationError('INVALID_INPUT', 'Threads image URL must use HTTPS.');
}

function parseResponse<T>(
  response: Awaited<ReturnType<FetchImpl>>,
  schema: { safeParse(value: unknown): { success: true; data: T } | { success: false } },
) {
  return response
    .json()
    .then((value) => {
      const parsed = schema.safeParse(value);
      if (!parsed.success)
        throw new OperationError(
          'PROVIDER_INVALID_OUTPUT',
          'Threads returned an invalid response; inspect the remote result before retrying.',
        );
      return parsed.data;
    })
    .catch((error: unknown) => {
      if (error instanceof OperationError) throw error;
      throw new OperationError(
        'PROVIDER_INVALID_OUTPUT',
        'Threads returned an invalid JSON response; inspect the remote result before retrying.',
      );
    });
}

export function createThreadsPublisher(
  environment: ThreadsEnvironment,
  options: ThreadsPublisherOptions = {},
): ThreadsPublisher {
  const fetchImpl = options.fetchImpl ?? fetch;
  const waitForMedia =
    options.waitForMedia ??
    ((milliseconds: number) => new Promise((resolve) => setTimeout(resolve, milliseconds)));
  async function request<T>(
    method: 'GET' | 'POST',
    path: string,
    params: Record<string, string> = {},
    schema: { safeParse(value: unknown): { success: true; data: T } | { success: false } },
  ) {
    const url = new URL(`${API_BASE}${path}`);
    const body = new URLSearchParams(params);
    if (method === 'GET') {
      for (const [key, value] of body) url.searchParams.set(key, value);
    }
    let response: Awaited<ReturnType<FetchImpl>>;
    try {
      response = await fetchImpl(url, {
        method,
        ...(method === 'POST'
          ? {
              headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
              body,
            }
          : {}),
      });
    } catch {
      throw new OperationError(
        'PROVIDER_UNAVAILABLE',
        'Threads request failed before a confirmed response was received.',
      );
    }
    if (!response.ok) throw providerError(response.status);
    return parseResponse(response, schema);
  }

  async function resolveProfile() {
    const profile = await request(
      'GET',
      '/me',
      { fields: 'id,username', access_token: environment.THREADS_ACCESS_TOKEN },
      threadsProfileSchema,
    );
    return profile;
  }

  async function createContainer(
    profileId: string,
    params: Record<string, string>,
  ): Promise<string> {
    const container = await request(
      'POST',
      `/${profileId}/threads`,
      { ...params, access_token: environment.THREADS_ACCESS_TOKEN },
      threadsContainerSchema,
    );
    return container.id;
  }

  async function publishContainer(profileId: string, containerId: string) {
    const post = await request(
      'POST',
      `/${profileId}/threads_publish`,
      { creation_id: containerId, access_token: environment.THREADS_ACCESS_TOKEN },
      threadsContainerSchema,
    );
    return post.id;
  }

  async function verify(postId: string): Promise<ThreadsPostVerification> {
    const post = await request(
      'GET',
      `/${postId}`,
      {
        fields: 'id,media_type,permalink,text,timestamp,username',
        access_token: environment.THREADS_ACCESS_TOKEN,
      },
      threadsPostSchema,
    );
    return {
      id: post.id,
      ...(post.media_type ? { mediaType: post.media_type } : {}),
      ...(post.permalink ? { permalink: post.permalink } : {}),
      ...(post.text ? { text: post.text } : {}),
      ...(post.timestamp ? { timestamp: post.timestamp } : {}),
      ...(post.username ? { username: post.username } : {}),
    };
  }

  async function publish(
    input: ThreadsPublishInput,
    publishOptions: {
      onProgress?: (progress: ThreadsPublishProgress) => void | Promise<void>;
    } = {},
  ): Promise<ThreadsPublicationResult> {
    const reportProgress = async (progress: ThreadsPublishProgress) => {
      await options.onProgress?.(progress);
      await publishOptions.onProgress?.(progress);
    };
    if (input.mediaType === 'TEXT') validateText(input.text);
    else if (input.text) validateText(input.text);
    if (input.mediaType === 'CAROUSEL') {
      if (input.imageUrls.length < 2 || input.imageUrls.length > 20)
        throw new OperationError('INVALID_INPUT', 'Threads carousels require 2–20 image URLs.');
      input.imageUrls.forEach(validateImageUrl);
    } else if (input.mediaType === 'IMAGE') {
      validateImageUrl(input.imageUrl);
    }

    const profile = await resolveProfile();
    await reportProgress({ profileId: profile.id });
    const childContainerIds: string[] = [];
    let containerId: string;

    if (input.mediaType === 'TEXT') {
      containerId = await createContainer(profile.id, {
        media_type: 'TEXT',
        text: input.text,
        ...(input.isMadeWithAi ? { is_made_with_ai: 'true' } : {}),
      });
      await reportProgress({ profileId: profile.id, containerId });
    } else if (input.mediaType === 'IMAGE') {
      containerId = await createContainer(profile.id, {
        media_type: 'IMAGE',
        image_url: input.imageUrl,
        ...(input.text ? { text: input.text } : {}),
        ...(input.isMadeWithAi ? { is_made_with_ai: 'true' } : {}),
      });
      await reportProgress({ profileId: profile.id, containerId });
    } else {
      for (const imageUrl of input.imageUrls) {
        childContainerIds.push(
          await createContainer(profile.id, {
            media_type: 'IMAGE',
            image_url: imageUrl,
            is_carousel_item: 'true',
          }),
        );
        await reportProgress({
          profileId: profile.id,
          childContainerIds: [...childContainerIds],
        });
      }
      containerId = await createContainer(profile.id, {
        media_type: 'CAROUSEL',
        children: childContainerIds.join(','),
        ...(input.text ? { text: input.text } : {}),
        ...(input.isMadeWithAi ? { is_made_with_ai: 'true' } : {}),
      });
      await reportProgress({
        profileId: profile.id,
        containerId,
        childContainerIds: [...childContainerIds],
      });
    }

    await waitForMedia(30_000);
    const postId = await publishContainer(profile.id, containerId);
    await reportProgress({
      profileId: profile.id,
      containerId,
      childContainerIds: [...childContainerIds],
      postId,
    });
    const verification = await verify(postId);
    return { profileId: profile.id, containerId, childContainerIds, postId, verification };
  }

  return {
    publish,
    verify: async (postId: string) => {
      if (!/^[0-9]+$/.test(postId))
        throw new OperationError('INVALID_INPUT', 'Threads post ID is invalid.');
      return verify(postId);
    },
  };
}
