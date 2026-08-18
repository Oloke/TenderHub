// helper to get server session in app router pages
import { getServerSession as getNextAuthSession } from 'next-auth'
import { authOptions } from './api/auth/[...nextauth]/route'

export async function getServerAuthSession(req?: any, res?: any) {
  return await getNextAuthSession(req, res, authOptions as any)
}
