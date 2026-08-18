import crypto from 'crypto'
import { prisma } from '@/lib/prisma'
import sgMail from '@sendgrid/mail'

if (process.env.SENDGRID_API_KEY) sgMail.setApiKey(process.env.SENDGRID_API_KEY)

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { email } = body
    if (!email) return new Response('Email required', { status: 400 })

    const user = await prisma.user.findUnique({ where: { email } })
    if (!user) return new Response('If the email exists, you will receive a reset link', { status: 200 })

    const token = crypto.randomBytes(32).toString('hex')
    const expires = new Date(Date.now() + 1000 * 60 * 60) // 1 hour

    // upsert verification token
    await prisma.verificationToken.upsert({
      where: { token },
      update: { identifier: email, expires },
      create: { identifier: email, token, expires }
    })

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

    return new Response('If the email exists, you will receive a reset link', { status: 200 })
  } catch (err: any) {
    console.error(err)
    return new Response(err.message || 'Server error', { status: 500 })
  }
}
