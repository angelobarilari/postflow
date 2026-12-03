import type { GenerationInput } from '@postflow/contracts/generation';

export const tones = {
  playful: 'Use relatable everyday humor. Never mock financial hardship.',
  serious: 'Be clear, measured and objective. Avoid alarmism.',
  gentle: 'Be warm and reassuring without guilt or pressure.',
  educational: 'Explain one useful practical idea simply.',
  bold: 'Use a direct, thought-provoking hook without misleading clickbait.',
} satisfies Record<GenerationInput['tone'], string>;
