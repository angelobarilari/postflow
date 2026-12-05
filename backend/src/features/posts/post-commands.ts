import type { CliContext, Options } from '../../config/cli-types.ts';
import { createPost } from './commands/create-post.ts';
import { editPost } from './commands/edit-post.ts';
import { showPost } from './commands/show-post.ts';
import { listPosts } from './commands/list-posts.ts';
import { postHistory } from './commands/post-history.ts';
import { renderPostCommand } from './commands/render-post.ts';
import { approvePostCommand } from './commands/approve-post.ts';
import { exportPostCommand } from './commands/export-post.ts';

export function postCommands(context: CliContext) {
  return {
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
