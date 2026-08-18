import { getServerAuthSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { createPresign } from '@/lib/s3'
import { v4 as uuidv4 } from 'uuid'

export async function POST(req: Request) {
  try {
    const session = await getServerAuthSession()
    if (!session || !session.user) return new Response('Unauthorized', { status: 401 })

    const body = await req.json()
    const { filename, contentType } = body
    if (!filename || !contentType) return new Response('Bad Request', { status: 400 })

    const key = `${process.env.S3_UPLOAD_PREFIX || 'vendor-docs/'}${session.user.email}-${uuidv4()}-${filename}`
    const presign = await createPresign(key, contentType)

    return new Response(JSON.stringify({ key, url: presign.url, fields: presign.fields }), { status: 200 })
  } catch (err: any) {
    console.error(err)
    return new Response(err.message || 'Server error', { status: 500 })
  }
}
