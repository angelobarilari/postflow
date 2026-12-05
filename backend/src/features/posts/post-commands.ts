import type { CliContext, Options } from '../../config/cli-types.ts';
import { createPost } from './commands/create-post.ts';
import { editPost } from './commands/edit-post.ts';
import { showPost } from './commands/show-post.ts';
import { listPosts } from './commands/list-posts.ts';
import { postHistory } from './commands/post-history.ts';
import { renderPostCommand } from './commands/render-post.ts';
import { approvePostCommand } from './commands/approve-post.ts';
import { exportPostCommand } from './commands/export-post.ts';

import { planPostCommand } from './commands/plan-post.ts';
import { generatePostCommand } from './commands/generate-post.ts';
import { recoverPostCommand } from './commands/recover-post.ts';
import { validatePostCommand } from './commands/validate-post.ts';

export function postCommands(context: CliContext) {
  return {
    'posts:plan': (options: Options) => planPostCommand(context, options),
    'posts:generate': (options: Options) => generatePostCommand(context, options),
    'posts:recover': (options: Options) => recoverPostCommand(context, options),
    'posts:validate': (options: Options) => validatePostCommand(context, options),
    'posts:create': (options: Options) => createPost(context, options),
    'posts:edit': (options: Options) => editPost(context, options),
    'posts:show': (options: Options) => showPost(context, options),
    'posts:list': (options: Options) => listPosts(context, options),
    'posts:history': (options: Options) => postHistory(context, options),
    'posts:render': (options: Options) => renderPostCommand(context, options),
    'posts:approve': (options: Options) => approvePostCommand(context, options),
    'posts:export': (options: Options) => exportPostCommand(context, options),
  };
}
