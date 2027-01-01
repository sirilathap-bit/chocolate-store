import { Pool } from 'pg';

declare global {
  // eslint-disable-next-line no-var
  var __vinterlysPgPool: Pool | undefined;
}

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.warn('DATABASE_URL is not set in environment variables.');
}

export const pool =
  global.__vinterlysPgPool ??
  new Pool({
    connectionString,
    ssl: {
      rejectUnauthorized: false
    },
    max: 5,
    idleTimeoutMillis: 20000,
    connectionTimeoutMillis: 10000
  });

if (process.env.NODE_ENV !== 'production') {
  global.__vinterlysPgPool = pool;
}

export async function query<T = Record<string, unknown>>(
  text: string,
  params?: unknown[]
): Promise<{ rows: T[]; rowCount: number | null }> {
  const result = await pool.query(text, params);
  return { rows: result.rows as T[], rowCount: result.rowCount };
}
