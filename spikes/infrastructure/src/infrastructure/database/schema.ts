import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

export const brands = sqliteTable('brands', {
  id: text('id').primaryKey(),
  workspaceId: text('workspace_id').notNull(),
  name: text('name').notNull(),
  version: integer('version').notNull(),
  context: text('context', { mode: 'json' }).notNull(),
  createdAt: text('created_at').notNull(),
});
