import { neon, Pool, type PoolClient } from "@neondatabase/serverless";

const globalForDb = globalThis as unknown as { biaflorPool?: Pool };

export function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL não configurada.");
  }
  return neon(url);
}

function getPool() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL não configurada.");
  }
  if (!globalForDb.biaflorPool) {
    globalForDb.biaflorPool = new Pool({ connectionString: url });
  }
  return globalForDb.biaflorPool;
}

/** Serializa alterações do mesmo pedido (pagamento, cancelamento, envio). */
export async function withTransaction<T>(
  fn: (client: PoolClient) => Promise<T>,
): Promise<T> {
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    try {
      await client.query("ROLLBACK");
    } catch {
      // conexão já encerrada
    }
    throw error;
  } finally {
    client.release();
  }
}
