export const commands = {
  help: [],
  'posts:create': ['--brand', '--file'],
  'posts:edit': ['--brand', '--id', '--expected-revision', '--file'],
  'posts:show': ['--brand', '--id', '--revision'],
  'posts:list': ['--brand'],
  'posts:history': ['--brand', '--id'],
  'posts:render': ['--brand', '--id', '--revision'],
  'posts:approve': ['--brand', '--id', '--revision'],
  'posts:export': ['--brand', '--id', '--revision', '--output'],
  'brands:import': ['--brand', '--file'],
  'brands:list': [],
  'brands:show': ['--brand'],
  generate: ['--brand', '--topic', '--tone', '--language'],
  'drafts:list': ['--brand'],
  'drafts:show': ['--brand', '--id', '--revision'],
  'drafts:history': ['--brand', '--id'],
  'drafts:edit': ['--brand', '--id', '--expected-revision', '--file'],
  'drafts:approve': ['--brand', '--id', '--revision'],
  'drafts:export': ['--brand', '--id', '--revision', '--output'],
  'drafts:recover': ['--brand', '--generation'],
} satisfies Record<string, readonly string[]>;

export type Command = keyof typeof commands;
