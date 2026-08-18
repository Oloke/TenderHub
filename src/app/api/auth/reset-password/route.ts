import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { email, token, password } = body
    if (!email || !token || !password) return new Response('Bad Request', { status: 400 })

    const record = await prisma.verificationToken.findUnique({ where: { token } })
    if (!record || record.identifier !== email) return new Response('Invalid or expired token', { status: 400 })
    if (record.expires < new Date()) return new Response('Token expired', { status: 400 })

    const hashed = await bcrypt.hash(password, 10)
    await prisma.user.update({ where: { email }, data: { password: hashed, emailVerified: new Date() } })

    // delete the token(s)
    await prisma.verificationToken.deleteMany({ where: { identifier: email } })
    await prisma.auditLog.create({ data: { action: 'PASSWORD_RESET_COMPLETED', target: email } })

    return new Response('Password reset successful', { status: 200 })
  } catch (err: any) {
    console.error(err)
    return new Response(err.message || 'Server error', { status: 500 })
  }
}
