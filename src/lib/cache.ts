import "server-only";
import net from "node:net";

interface MemoryEntry {
  value: string;
  expiresAt: number;
}

const MAX_MEMORY_ENTRIES = 500;
const REDIS_TIMEOUT_MS = 1500;

declare global {
  var __vrMemCache: Map<string, MemoryEntry> | undefined;
  var __vrCacheInflight: Map<string, Promise<unknown>> | undefined;
}

function getMemCache(): Map<string, MemoryEntry> {
  if (!globalThis.__vrMemCache) {
    globalThis.__vrMemCache = new Map();
  }
  return globalThis.__vrMemCache;
}

function getInflightMap(): Map<string, Promise<unknown>> {
  if (!globalThis.__vrCacheInflight) {
    globalThis.__vrCacheInflight = new Map();
  }
  return globalThis.__vrCacheInflight;
}

function memGet(key: string): string | null {
  const store = getMemCache();
  const entry = store.get(key);
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    store.delete(key);
    return null;
  }
  // Refresh insertion order for basic LRU eviction
  store.delete(key);
  store.set(key, entry);
  return entry.value;
}

function memSet(key: string, serialized: string, ttlSeconds: number): void {
  const store = getMemCache();
  if (store.size >= MAX_MEMORY_ENTRIES && !store.has(key)) {
    const oldestKey = store.keys().next().value;
    if (oldestKey) store.delete(oldestKey);
  }
  store.set(key, {
    value: serialized,
    expiresAt: Date.now() + ttlSeconds * 1000,
  });
}

function memDeletePrefix(prefix: string): void {
  const store = getMemCache();
  for (const key of Array.from(store.keys())) {
    if (key.startsWith(prefix)) {
      store.delete(key);
    }
  }
}

function getUpstashConfig(): { url: string; token: string } | null {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim()?.replace(/\/+$/, "");
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!url || !token) return null;
  return { url, token };
}

async function upstashCommand(args: (string | number)[]): Promise<unknown> {
  const cfg = getUpstashConfig();
  if (!cfg) return null;
  const res = await fetch(cfg.url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(args),
    signal: AbortSignal.timeout(REDIS_TIMEOUT_MS),
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { result?: unknown };
  return data.result ?? null;
}

function encodeRespCommand(args: (string | number)[]): Buffer {
  const chunks: Buffer[] = [Buffer.from(`*${args.length}\r\n`, "utf8")];
  for (const arg of args) {
    const buf = Buffer.from(String(arg), "utf8");
    chunks.push(Buffer.from(`$${buf.length}\r\n`, "utf8"), buf, Buffer.from("\r\n", "utf8"));
  }
  return Buffer.concat(chunks);
}

async function redisTcpCommand(args: (string | number)[]): Promise<string | null> {
  const redisUrl = process.env.REDIS_URL?.trim();
  if (!redisUrl) return null;

  let parsed: URL;
  try {
    parsed = new URL(redisUrl);
  } catch {
    return null;
  }

  const host = parsed.hostname || "127.0.0.1";
  const port = Number(parsed.port || 6379);
  const password = parsed.password ? decodeURIComponent(parsed.password) : "";

  return new Promise((resolve) => {
    const socket = net.createConnection({ host, port });
    let settled = false;
    const chunks: Buffer[] = [];

    const finish = (val: string | null) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      resolve(val);
    };

    socket.setTimeout(REDIS_TIMEOUT_MS, () => finish(null));
    socket.on("error", () => finish(null));
    socket.on("connect", () => {
      const payload = password
        ? Buffer.concat([encodeRespCommand(["AUTH", password]), encodeRespCommand(args)])
        : encodeRespCommand(args);
      socket.write(payload);
    });

    socket.on("data", (chunk) => {
      chunks.push(chunk);
      const text = Buffer.concat(chunks).toString("utf8");
      const lines = text.split("\r\n");
      // Wait for final response after optional AUTH +OK line
      const startIndex = password ? (lines[0]?.startsWith("+OK") ? 1 : 0) : 0;
      const line = lines[startIndex];
      if (!line) return;
      if (line.startsWith("$")) {
        const len = Number(line.slice(1));
        if (len === -1) return finish(null);
        const body = lines[startIndex + 1];
        if (body !== undefined && Buffer.byteLength(body, "utf8") >= len) {
          return finish(body);
        }
      } else if (line.startsWith("+") || line.startsWith(":")) {
        return finish(line.slice(1));
      } else if (line.startsWith("-")) {
        return finish(null);
      }
    });
  });
}

export async function cacheGet<T>(key: string): Promise<T | null> {
  const memRaw = memGet(key);
  if (memRaw !== null) {
    try {
      return JSON.parse(memRaw) as T;
    } catch {
      // ignore corrupted entry
    }
  }

  try {
    let remoteRaw: string | null = null;
    if (getUpstashConfig()) {
      const res = await upstashCommand(["GET", key]);
      if (typeof res === "string") remoteRaw = res;
    } else if (process.env.REDIS_URL?.trim()) {
      remoteRaw = await redisTcpCommand(["GET", key]);
    }
    if (remoteRaw) {
      memSet(key, remoteRaw, 30);
      return JSON.parse(remoteRaw) as T;
    }
  } catch {
    // fail open to primary DB
  }

  return null;
}

export async function cacheSet<T>(key: string, value: T, ttlSeconds = 60): Promise<void> {
  const serialized = JSON.stringify(value);
  memSet(key, serialized, ttlSeconds);

  try {
    if (getUpstashConfig()) {
      await upstashCommand(["SET", key, serialized, "EX", ttlSeconds]);
    } else if (process.env.REDIS_URL?.trim()) {
      await redisTcpCommand(["SET", key, serialized, "EX", ttlSeconds]);
    }
  } catch {
    // fail open
  }
}

export async function cacheDelete(...keys: string[]): Promise<void> {
  if (keys.length === 0) return;
  const store = getMemCache();
  for (const k of keys) store.delete(k);

  try {
    if (getUpstashConfig()) {
      await upstashCommand(["DEL", ...keys]);
    } else if (process.env.REDIS_URL?.trim()) {
      await redisTcpCommand(["DEL", ...keys]);
    }
  } catch {
    // fail open
  }
}

export async function cacheInvalidatePrefix(prefix: string): Promise<void> {
  memDeletePrefix(prefix);
  // Bump namespace version key in Redis so all derived keys miss cleanly without KEYS * scan
  const versionKey = `vr:ver:${prefix}`;
  const nextVer = String(Date.now());
  memSet(versionKey, JSON.stringify(nextVer), 86400);
  try {
    if (getUpstashConfig()) {
      await upstashCommand(["SET", versionKey, JSON.stringify(nextVer), "EX", 86400]);
    } else if (process.env.REDIS_URL?.trim()) {
      await redisTcpCommand(["SET", versionKey, JSON.stringify(nextVer), "EX", 86400]);
    }
  } catch {
    // fail open
  }
}

async function getNamespaceVersion(prefix: string): Promise<string> {
  const v = await cacheGet<string>(`vr:ver:${prefix}`);
  return v ?? "1";
}

/**
 * Cache-aside helper with Redis + L1 memory + concurrent in-flight deduplication.
 */
export async function withCache<T>(
  namespace: string,
  subKey: string,
  ttlSeconds: number,
  fetcher: () => Promise<T>
): Promise<T> {
  const ver = await getNamespaceVersion(namespace);
  const fullKey = `${namespace}:${ver}:${subKey}`;

  const hit = await cacheGet<T>(fullKey);
  if (hit !== null) return hit;

  const inflight = getInflightMap();
  const existing = inflight.get(fullKey) as Promise<T> | undefined;
  if (existing) return existing;

  const work = fetcher()
    .then(async (result) => {
      await cacheSet(fullKey, result, ttlSeconds);
      return result;
    })
    .finally(() => {
      inflight.delete(fullKey);
    });

  inflight.set(fullKey, work);
  return work;
}
