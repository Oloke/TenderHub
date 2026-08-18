import { PrismaAdapter } from '@next-auth/prisma-adapter'
import NextAuth from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

export const authOptions = {
  adapter: PrismaAdapter(prisma),
  session: {
    strategy: 'jwt'
  },
  providers: [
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
        // return user object - NextAuth will add to token in callback
        return { id: user.id, email: user.email, name: user.fullName, role: user.role.name }
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      // On sign in, attach role from user
      if (user) {
        // user.role may be a string here from authorize
        token.role = (user as any).role || token.role
      }
      return token
    },
    async session({ session, token }) {
      // expose role to client
      (session as any).user.role = token.role
      return session
    }
  },
  secret: process.env.NEXTAUTH_SECRET
}

const handler = NextAuth(authOptions)

export { handler as GET, handler as POST }
