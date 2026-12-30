import { PrismaPg } from "@prisma/adapter-pg";
import { Pool, type PoolClient } from "pg";
import type { Logger } from "../../../application/src/index.js";
import { PrismaClient } from "../generated/prisma/client.js";

/** ping が接続プールに求める最小限の操作。テストで差し替えられるよう構造型にする。 */
export interface PingPool {
  connect(): Promise<Pick<PoolClient, "query" | "release">>;
}

export interface Database {
  prisma: PrismaClient;
  /** DB への到達確認。無応答の DB で /readyz が滞留しないよう期限を付ける。 */
  ping(timeoutMs?: number): Promise<void>;
}

export function createDatabase(databaseUrl: string, logger: Logger): Database {
  const pool = new Pool({ connectionString: databaseUrl, connectionTimeoutMillis: 3000 });
  attachPoolErrorLogger(pool, logger);
  const adapter = new PrismaPg(pool);
  return {
    prisma: new PrismaClient({ adapter }),
    ping: (timeoutMs = 3000) => pingPool(pool, timeoutMs),
  };
}

/**
 * プールから接続を借りて SELECT 1 を実行する。
 * タイムアウトは待機を打ち切るだけで実行中クエリは止まらないため、
 * 失敗・期限切れ時は release(true) で接続ごと破棄し、サーバー側のクエリも終わらせる。
 * これにより無応答 DB への /readyz 反復で未完了クエリがプールに残らない。
 */
export async function pingPool(pool: PingPool, timeoutMs = 3000): Promise<void> {
  const client = await connectWithTimeout(pool, timeoutMs);
  let timer: NodeJS.Timeout | undefined;
  try {
    await Promise.race([
      client.query("SELECT 1"),
      new Promise<never>((_resolve, reject) => {
        timer = setTimeout(() => reject(new Error("database ping timed out")), timeoutMs);
      }),
    ]);
  } catch (err) {
    client.release(true);
    throw err;
  } finally {
    clearTimeout(timer);
  }
  client.release();
}

/** プール枯渇時に connect の待機自体が滞留しないよう期限を付ける。 */
async function connectWithTimeout(
  pool: PingPool,
  timeoutMs: number,
): Promise<Pick<PoolClient, "query" | "release">> {
  let timer: NodeJS.Timeout | undefined;
  const connecting = pool.connect();
  try {
    return await Promise.race([
      connecting,
      new Promise<never>((_resolve, reject) => {
        timer = setTimeout(() => reject(new Error("database ping timed out")), timeoutMs);
      }),
    ]);
  } catch (err) {
    // 期限切れ後に接続が取れたら、漏らさずプールへ返す。
    connecting.then(
      (client) => client.release(),
      () => {},
    );
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * 待機中接続が切れると Pool は error イベントを出す。リスナーがないと
 * 未処理例外でプロセスが落ち、/healthz まで止まるため、生成直後に登録して
 * ログに残すだけにする。DB 復旧後はプールが新しい接続を張る。
 *
 * 借りている最中の接続が切れた場合は Pool ではなく Client 自体が error を出すため、
 * connect のたびに接続ごとのリスナーも登録する。待機中の切断では両方が出るので、
 * Client 側は warn に下げて二重の error ログにしない。
 */
export function attachPoolErrorLogger(pool: Pick<Pool, "on">, logger: Logger): void {
  pool.on("error", (err) => {
    logger.error({ err: String(err) }, "database pool error");
  });
  pool.on("connect", (client) => {
    client.on("error", (err) => {
      logger.warn({ err: String(err) }, "database client error");
    });
  });
}
