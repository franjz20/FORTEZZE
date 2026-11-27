import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

/**
 * Cache simple sobre Redis con fallback en memoria.
 * Si REDIS_URL no esta definida o Redis no responde, usa un Map local
 * (suficiente para dev; en prod conviene Redis).
 */
@Injectable()
export class CacheService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(CacheService.name);
  private redis?: Redis;
  private memory = new Map<string, { value: string; expiresAt: number }>();
  private useMemory = true;

  constructor(private readonly config: ConfigService) {}

  async onModuleInit() {
    const url = this.config.get<string>('REDIS_URL');
    if (!url) {
      this.logger.warn('REDIS_URL no definida - usando cache en memoria');
      return;
    }
    this.redis = new Redis(url, {
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      retryStrategy: (times) => (times > 3 ? null : Math.min(times * 200, 2000)),
    });
    this.redis.on('error', () => {
      this.useMemory = true;
    });
    try {
      await this.redis.connect();
      this.useMemory = false;
      this.logger.log('Cache conectado a Redis');
    } catch {
      this.logger.warn('No se pudo conectar a Redis - usando cache en memoria');
      this.useMemory = true;
    }
  }

  async onModuleDestroy() {
    await this.redis?.quit().catch(() => undefined);
  }

  async get<T>(key: string): Promise<T | null> {
    try {
      if (!this.useMemory && this.redis) {
        const raw = await this.redis.get(key);
        return raw ? (JSON.parse(raw) as T) : null;
      }
    } catch {
      /* fallback a memoria */
    }
    const entry = this.memory.get(key);
    if (!entry) return null;
    if (entry.expiresAt < Date.now()) {
      this.memory.delete(key);
      return null;
    }
    return JSON.parse(entry.value) as T;
  }

  async set(key: string, value: unknown, ttlSeconds = 60): Promise<void> {
    const raw = JSON.stringify(value);
    try {
      if (!this.useMemory && this.redis) {
        await this.redis.set(key, raw, 'EX', ttlSeconds);
        return;
      }
    } catch {
      /* fallback a memoria */
    }
    this.memory.set(key, { value: raw, expiresAt: Date.now() + ttlSeconds * 1000 });
  }

  async getOrSet<T>(key: string, factory: () => Promise<T>, ttlSeconds = 60): Promise<T> {
    const cached = await this.get<T>(key);
    if (cached !== null) return cached;
    const value = await factory();
    await this.set(key, value, ttlSeconds);
    return value;
  }

  async del(key: string): Promise<void> {
    this.memory.delete(key);
    try {
      if (!this.useMemory && this.redis) await this.redis.del(key);
    } catch {
      /* noop */
    }
  }

  async delByPrefix(prefix: string): Promise<void> {
    for (const key of [...this.memory.keys()]) {
      if (key.startsWith(prefix)) this.memory.delete(key);
    }
    try {
      if (!this.useMemory && this.redis) {
        let cursor = '0';
        do {
          const [next, keys] = await this.redis.scan(cursor, 'MATCH', `${prefix}*`, 'COUNT', 100);
          cursor = next;
          if (keys.length) await this.redis.del(...keys);
        } while (cursor !== '0');
      }
    } catch {
      /* noop */
    }
  }
}
