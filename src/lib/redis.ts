import Redis from 'ioredis'

let client: Redis | null = null

export function getRedisClient() {
  if (client) return client
  const url = process.env.REDIS_URL
  if (!url) {
    return null
  }
  client = new Redis(url)
  return client
}

export async function incrWithExpiry(key: string, windowSec: number) {
  const r = getRedisClient()
  if (!r) throw new Error('Redis not configured')
  const val = await r.incr(key)
  if (val === 1) {
    await r.expire(key, windowSec)
  }
  const ttl = await r.ttl(key)
  return { count: val, ttl }
}
