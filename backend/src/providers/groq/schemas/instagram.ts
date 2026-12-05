import { z } from 'zod';
import { instagramOutputSchema } from '@postflow/contracts/editorial';

export const instagramResponseJsonSchema = z.toJSONSchema(instagramOutputSchema, {
  target: 'draft-7',
  override: ({ jsonSchema }) => {
    delete jsonSchema.minLength;
    delete jsonSchema.maxLength;
    delete jsonSchema.minItems;
    delete jsonSchema.maxItems;
    delete jsonSchema.default;
  },
});
delete instagramResponseJsonSchema.$schema;
