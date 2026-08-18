import { getServerAuthSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(req: Request) {
  try {
    const session = await getServerAuthSession()
    if (!session || !session.user) return new Response('Unauthorized', { status: 401 })
    const userId = (session as any).user.id

    const body = await req.json()
    // Expect body to include company details and documents array
    const draft = await prisma.vendorDraft.findUnique({ where: { userId } })
    if (!draft) return new Response('No draft found', { status: 400 })

    const data = draft.data as any

    // basic validation
    if (!data.companyName) return new Response('Company name required', { status: 400 })

    // create vendor
    const vendor = await prisma.vendor.create({
      data: {
        userId,
        companyName: data.companyName,
        registrationNumber: data.registrationNumber,
        industry: data.industry,
        website: data.website,
        description: data.description,
        status: 'PENDING'
      }
    })

    // create vendor documents if any
    const documents = (data.documents || []) as Array<any>
    for (const doc of documents) {
      await prisma.vendorDocument.create({ data: { vendorId: vendor.id, filename: doc.filename, s3Key: doc.s3Key } })
    }

    // remove draft
    await prisma.vendorDraft.delete({ where: { userId } })

    // create audit log
    await prisma.auditLog.create({ data: { userId, action: 'VENDOR_REGISTRATION_SUBMITTED', target: vendor.id, details: { vendor } } })

    return new Response(JSON.stringify({ vendorId: vendor.id }), { status: 201 })
  } catch (err: any) {
    console.error(err)
    return new Response(err.message || 'Server error', { status: 500 })
  }
}
