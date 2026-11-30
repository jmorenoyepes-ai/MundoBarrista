// ============================================
// MundoBarrista — Redis Client Singleton & Telemetría de Caché
// ============================================

import Redis from 'ioredis';

const globalForRedis = globalThis as unknown as {
  redis: Redis | undefined;
  cacheMetrics: {
    hits: number;
    misses: number;
    fallbacks: number;
    lastOperationAt: string | null;
  };
};

if (!globalForRedis.cacheMetrics) {
  globalForRedis.cacheMetrics = {
    hits: 0,
    misses: 0,
    fallbacks: 0,
    lastOperationAt: null,
  };
}

function createRedisClient(): Redis {
  const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';

  const client = new Redis(redisUrl, {
    maxRetriesPerRequest: 1,
    enableOfflineQueue: false,
    connectTimeout: 1500,
    retryStrategy(times) {
      if (times > 2) return null;
      return 1000;
    },
    lazyConnect: true,
  });

  client.on('error', (err) => {
    if (process.env.NODE_ENV === 'development') {
      console.warn('[Redis] Sin conexión activa (modo fallback):', err.message || 'offline');
    }
  });

  client.on('connect', () => {
    console.log('[Redis] Conectado exitosamente');
  });

  return client;
}

export const redis = globalForRedis.redis ?? createRedisClient();

if (process.env.NODE_ENV !== 'production') {
  globalForRedis.redis = redis;
}

// ============================================
// Constantes y Métricas de Caché
// ============================================

/** TTL en segundos para partidos en vivo (2 minutos) */
export const CACHE_TTL_LIVE = 120;

/** TTL en segundos para tablas y calendarios (6 horas) */
export const CACHE_TTL_STATIC = 21600;

export interface CacheResult<T> {
  data: T;
  cacheStatus: 'HIT' | 'MISS' | 'BYPASS';
  ttlSeconds: number;
  durationMs: number;
}

/**
 * Obtiene datos del caché o ejecuta la función y guarda el resultado.
 */
export async function getCachedOrFetch<T>(
  key: string,
  ttlSeconds: number,
  fetchFn: () => Promise<T>
): Promise<T> {
  const res = await getCachedOrFetchWithMeta(key, ttlSeconds, fetchFn);
  return res.data;
}

/**
 * Versión con metadatos de telemetría (HIT / MISS / duración en ms)
 */
export async function getCachedOrFetchWithMeta<T>(
  key: string,
  ttlSeconds: number,
  fetchFn: () => Promise<T>
): Promise<CacheResult<T>> {
  const start = performance.now();

  try {
    if (redis.status === 'wait') {
      await redis.connect().catch(() => {});
    }
    if (redis.status === 'ready') {
      const cached = await redis.get(key);
      if (cached) {
        globalForRedis.cacheMetrics.hits += 1;
        globalForRedis.cacheMetrics.lastOperationAt = new Date().toISOString();
        return {
          data: JSON.parse(cached) as T,
          cacheStatus: 'HIT',
          ttlSeconds,
          durationMs: Math.round((performance.now() - start) * 100) / 100,
        };
      }
    }
  } catch {
    globalForRedis.cacheMetrics.fallbacks += 1;
  }

  const data = await fetchFn();
  globalForRedis.cacheMetrics.misses += 1;
  globalForRedis.cacheMetrics.lastOperationAt = new Date().toISOString();

  let savedToRedis = false;
  try {
    if (redis.status === 'ready') {
      await redis.set(key, JSON.stringify(data), 'EX', ttlSeconds);
      savedToRedis = true;
    }
  } catch {
    globalForRedis.cacheMetrics.fallbacks += 1;
  }

  return {
    data,
    cacheStatus: savedToRedis ? 'MISS' : 'BYPASS',
    ttlSeconds,
    durationMs: Math.round((performance.now() - start) * 100) / 100,
  };
}

/**
 * Retorna el estado actual de Redis y las métricas acumuladas
 */
export async function getRedisHealth() {
  let connected = false;
  let latencyMs: number | null = null;
  let cachedKeys: Array<{ key: string; ttl: number }> = [];

  try {
    const t0 = performance.now();
    if (redis.status === 'wait') {
      await redis.connect().catch(() => {});
    }
    if (redis.status === 'ready') {
      const pong = await redis.ping();
      if (pong === 'PONG') {
        connected = true;
        latencyMs = Math.round((performance.now() - t0) * 100) / 100;

        const keys = await redis.keys('mb:*');
        cachedKeys = await Promise.all(
          keys.slice(0, 25).map(async (k) => ({
            key: k,
            ttl: await redis.ttl(k),
          }))
        );
      }
    }
  } catch {
    connected = false;
  }

  return {
    connected,
    status: redis.status,
    latencyMs,
    metrics: { ...globalForRedis.cacheMetrics },
    cachedKeys,
    config: {
      ttlLiveSeconds: CACHE_TTL_LIVE,
      ttlStaticSeconds: CACHE_TTL_STATIC,
    },
  };
}

/**
 * Limpia todas las claves de caché de MundoBarrista (mb:*)
 */
export async function clearFootballCache(): Promise<{ cleared: number }> {
  globalForRedis.cacheMetrics = {
    hits: 0,
    misses: 0,
    fallbacks: 0,
    lastOperationAt: new Date().toISOString(),
  };

  try {
    if (redis.status === 'ready') {
      const keys = await redis.keys('mb:*');
      if (keys.length > 0) {
        await redis.del(...keys);
      }
      return { cleared: keys.length };
    }
  } catch {
    // ignore
  }

  return { cleared: 0 };
}
