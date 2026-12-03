export type Bindings = { DB: D1Database; ADMIN_CREDENTIALS: string };
export type RequestVariables = { workspaceId: string; requestId: string };
export type AppEnvironment = { Bindings: Bindings; Variables: RequestVariables };
