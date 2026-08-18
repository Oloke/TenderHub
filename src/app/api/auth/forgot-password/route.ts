import crypto from 'crypto'
import { prisma } from '@/lib/prisma'
import sgMail from '@sendgrid/mail'
import { getRedisClient, incrWithExpiry } from '@/lib/redis'

if (process.env.SENDGRID_API_KEY) sgMail.setApiKey(process.env.SENDGRID_API_KEY)

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { email } = body
    if (!email) return new Response('Email required', { status: 400 })

    // rate limit per ip and per email
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || req.headers.get('x-real-ip') || 'unknown'
    const redis = getRedisClient()
    if (redis) {
      try {
        const emailKey = `rl:fp:email:${email}`
        const ipKey = `rl:fp:ip:${ip}`
        const emailLimit = 5
        const ipLimit = 20
        const windowSec = 60 * 60 // 1 hour
        const emailRes = await incrWithExpiry(emailKey, windowSec)
        if (emailRes.count > emailLimit) return new Response('Too many requests for this email', { status: 429 })
        const ipRes = await incrWithExpiry(ipKey, windowSec)
        if (ipRes.count > ipLimit) return new Response('Too many requests from this IP', { status: 429 })
      } catch (err) {
        console.warn('Redis rate limit failed, continuing without limit:', err)
      }
    } else {
      // in-memory simple limiter fallback
      // not implemented here for brevity; production should set REDIS_URL
    }

    const user = await prisma.user.findUnique({ where: { email } })
    if (!user) return new Response('If the email exists, you will receive a reset link', { status: 200 })

    const token = crypto.randomBytes(32).toString('hex')
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex')
    const expires = new Date(Date.now() + 1000 * 60 * 60) // 1 hour

    // create verification token with hashed token
    await prisma.verificationToken.create({ data: { identifier: email, tokenHash, expires } })

    const resetUrl = `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/auth/reset-password?token=${token}&email=${encodeURIComponent(email)}`
    const from = process.env.SENDGRID_FROM || 'TenderHub <no-reply@tenderhub.local>'

    const msg = {
      to: email,
      from,
      subject: 'TenderHub — Password reset',
      text: `Reset your password: ${resetUrl}`,
      html: `<p>We received a request to reset your password. Click the link below to set a new password:</p><p><a href="${resetUrl}">Reset password</a></p><p>This link will expire in 1 hour.</p>`
    }

    await sgMail.send(msg)
    await prisma.auditLog.create({ data: { action: 'PASSWORD_RESET_REQUEST', target: email } })

    // Return generic response
    return new Response('If the email exists, you will receive a reset link', { status: 200 })
  } catch (err: any) {
    console.error(err)
    return new Response(err.message || 'Server error', { status: 500 })
  }
}
