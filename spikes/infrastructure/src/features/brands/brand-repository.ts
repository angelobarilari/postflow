import { drizzle } from 'drizzle-orm/d1';
import { and, eq } from 'drizzle-orm';
import { brands } from '../../infrastructure/database/schema.ts';
import { brandSchema, type CreateBrand } from '@postflow/contracts/experimental/brands';

export function brandRepository(binding: D1Database) {
  const db = drizzle(binding);
  return {
    list: async (workspaceId: string) =>
      (await db.select().from(brands).where(eq(brands.workspaceId, workspaceId))).map((row) =>
        brandSchema.parse(row),
      ),
    get: async (workspaceId: string, id: string) => {
      const row = (
        await db
          .select()
          .from(brands)
          .where(and(eq(brands.workspaceId, workspaceId), eq(brands.id, id)))
      )[0];
      return row ? brandSchema.parse(row) : undefined;
    },
    create: async (workspaceId: string, input: CreateBrand) => {
      const row = (
        await db
          .insert(brands)
          .values({
            id: crypto.randomUUID(),
            workspaceId,
            ...input,
            version: 1,
            createdAt: new Date().toISOString(),
          })
          .returning()
      )[0];
      return brandSchema.parse(row);
    },
  };
}
