export type OperationCode =
  | 'PROVIDER_QUOTA'
  | 'PROVIDER_AUTH'
  | 'PROVIDER_UNAVAILABLE'
  | 'PROVIDER_REJECTED'
  | 'PROVIDER_INVALID_OUTPUT'
  | 'LOCAL_LIMIT'
  | 'LOCAL_PAUSED'
  | 'LOCAL_USAGE_INVALID'
  | 'LOCAL_LOCKED'
  | 'INVALID_CONFIGURATION'
  | 'INVALID_INPUT'
  | 'LOCAL_DATA_INVALID'
  | 'LOCAL_CONFLICT'
  | 'BRAND_NOT_FOUND'
  | 'DRAFT_NOT_FOUND'
  | 'POST_NOT_FOUND'
  | 'POST_NOT_RENDERED'
  | 'DUPLICATE_CONTENT'
  | 'PLAN_EXHAUSTED'
  | 'EDITORIAL_BLOCKED'
  | 'RENDER_FAILED'
  | 'REVISION_NOT_FOUND'
  | 'CHECKPOINT_NOT_FOUND'
  | 'WRITE_INCOMPLETE'
  | 'GENERATION_FAILED'
  | 'MEDIA_PLAN_NOT_FOUND'
  | 'MEDIA_GROUP_INVALID'
  | 'MEDIA_SOURCE_CHANGED'
  | 'MEDIA_UPLOAD_FAILED'
  | 'MEDIA_UPLOAD_UNCERTAIN'
  | 'THREADS_PUBLICATION_NOT_FOUND'
  | 'THREADS_PUBLISH_FAILED'
  | 'THREADS_PUBLISH_UNCERTAIN'
  | 'THREADS_PUBLISH_CONFLICT';

/** Only these controlled codes may be included in CLI diagnostics and the usage ledger. */
export class OperationError extends Error {
  readonly code: OperationCode;
  constructor(code: OperationCode, message: string) {
    super(message);
    this.code = code;
  }
}
