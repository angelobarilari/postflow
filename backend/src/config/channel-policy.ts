/** Static preflight rules verified against Meta's primary docs on 2026-12-05. Recheck before publishing. */
export const CHANNEL_POLICY_VERSION = 'meta-static-2026-12-05';
export const INSTAGRAM_POLICY = {
  caption: 2200,
  hashtags: 30,
  mentions: 20,
  jpegBytes: 8_000_000,
  minWidth: 320,
  maxWidth: 1440,
  minAspect: 4 / 5,
  maxAspect: 1.91,
} as const;
export const THREADS_TEXT_LIMIT = 500;
export const CHANNEL_SOURCES = {
  instagram:
    'https://developers.facebook.com/documentation/instagram-platform/instagram-graph-api/reference/ig-user/media',
  threads: 'https://developers.facebook.com/documentation/threads/posts',
} as const;
