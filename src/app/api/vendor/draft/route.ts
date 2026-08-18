import { getServerAuthSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  return new Response('Method not allowed', { status: 405 })
}

export async function POST(req: Request) {
  try {
    const session = await getServerAuthSession()
    if (!session || !session.user) return new Response('Unauthorized', { status: 401 })

    const body = await req.json()
    // body should contain the draft data partial
    const userId = (session as any).user.id
    if (!userId) return new Response('Unauthorized', { status: 401 })

    const existing = await prisma.vendorDraft.findUnique({ where: { userId } })
    if (existing) {
      const updated = await prisma.vendorDraft.update({ where: { userId }, data: { data: body } })
      return new Response(JSON.stringify(updated), { status: 200 })
    }

    const created = await prisma.vendorDraft.create({ data: { userId, data: body } })
    return new Response(JSON.stringify(created), { status: 201 })
  } catch (err: any) {
    console.error(err)
    return new Response(err.message || 'Server error', { status: 500 })
  }
}
