export const commands = {
  help: [],
  'brands:import': ['--brand', '--file'],
  'brands:list': [],
  'brands:show': ['--brand'],
  generate: ['--brand', '--topic', '--tone', '--language'],
  'drafts:list': ['--brand'],
  'drafts:show': ['--brand', '--id'],
  'drafts:recover': ['--brand', '--generation'],
} satisfies Record<string, readonly string[]>;

export type Command = keyof typeof commands;
