import { PrismaAdapter } from '@next-auth/prisma-adapter'
import NextAuth from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import EmailProvider from 'next-auth/providers/email'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'
import sgMail from '@sendgrid/mail'

if (process.env.SENDGRID_API_KEY) {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY)
}

async function sendVerificationRequest({ identifier, url, provider }: any) {
  // identifier is the user's email
  const from = process.env.SENDGRID_FROM || 'TenderHub <no-reply@tenderhub.local>'
  const to = identifier
  const subject = 'Sign in to TenderHub'

  const html = `
    <p>Hello,</p>
    <p>Click the link below to sign in to TenderHub:</p>
    <p><a href="${url}">${url}</a></p>
    <p>This link will expire shortly.</p>
    <p>If you did not request this email, you can safely ignore it.</p>
  `

  const text = `Sign in to TenderHub: ${url}`

  await sgMail.send({ to, from, subject, text, html })
}

export const authOptions = {
  adapter: PrismaAdapter(prisma),
  session: {
    strategy: 'jwt'
  },
  providers: [
    EmailProvider({
      // NextAuth needs a "server" config but we are sending with SendGrid directly via sendVerificationRequest
      server: process.env.EMAIL_SERVER || '',
      from: process.env.SENDGRID_FROM,
      sendVerificationRequest
    }),
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'text' },
        password: { label: 'Password', type: 'password' }
      },
      async authorize(credentials) {
        if (!credentials) return null
        const user = await prisma.user.findUnique({ where: { email: credentials.email }, include: { role: true } })
        if (!user || !user.password) return null
        const isValid = await bcrypt.compare(credentials.password, user.password)
        if (!isValid) return null
        return { id: user.id, email: user.email, name: user.fullName, role: user.role.name }
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role || token.role
      }
      return token
    },
    async session({ session, token }) {
      (session as any).user.role = token.role
      return session
    }
  },
  secret: process.env.NEXTAUTH_SECRET
}

const handler = NextAuth(authOptions)
export { handler as GET, handler as POST }
