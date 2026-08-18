import { S3Client } from '@aws-sdk/client-s3'
import { createPresignedPost } from '@aws-sdk/s3-presigned-post'

const region = process.env.AWS_REGION
const bucket = process.env.AWS_S3_BUCKET

if (!bucket) {
  console.warn('AWS_S3_BUCKET is not defined. Presigned upload endpoints will fail until configured.')
}

export async function createPresign(fileKey: string, contentType: string) {
  if (!region || !process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY || !bucket) {
    throw new Error('S3 not configured')
  }

  const client = new S3Client({
    region,
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!
    }
  })

  const params = {
    Bucket: bucket,
    Key: fileKey,
    Conditions: [['content-length-range', 0, 26214400]], // 25MB limit
    Fields: { 'Content-Type': contentType }
  }

  const presigned = await createPresignedPost(client, params)
  return presigned
}
