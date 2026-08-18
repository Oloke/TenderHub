import { getServerAuthSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await getServerAuthSession()
  if (!session || !session.user || (session as any).user.role !== 'ADMIN') return new Response('Unauthorized', { status: 401 })

  const pending = await prisma.vendor.findMany({ where: { status: 'PENDING' }, include: { documents: true } })
  return new Response(JSON.stringify(pending), { status: 200 })
}

export async function POST(req: Request) {
  const session = await getServerAuthSession()
  if (!session || !session.user || (session as any).user.role !== 'ADMIN') return new Response('Unauthorized', { status: 401 })

  const body = await req.json()
  const { vendorId, action } = body
  if (!vendorId || !action) return new Response('Bad Request', { status: 400 })

  if (action === 'approve') {
    await prisma.vendor.update({ where: { id: vendorId }, data: { status: 'ACTIVE' } })
    await prisma.auditLog.create({ data: { userId: (session as any).user.id, action: 'VENDOR_APPROVED', target: vendorId } })
    return new Response('OK', { status: 200 })
  }

  if (action === 'reject') {
    await prisma.vendor.update({ where: { id: vendorId }, data: { status: 'REJECTED' } })
    await prisma.auditLog.create({ data: { userId: (session as any).user.id, action: 'VENDOR_REJECTED', target: vendorId } })
    return new Response('OK', { status: 200 })
  }

  return new Response('Bad Request', { status: 400 })
}
