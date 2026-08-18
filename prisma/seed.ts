import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
const prisma = new PrismaClient()

async function main() {
  console.log('Seeding roles...')
  const adminRole = await prisma.role.upsert({
    where: { name: 'ADMIN' },
    update: {},
    create: { name: 'ADMIN' }
  })
  const orgRole = await prisma.role.upsert({
    where: { name: 'ORGANIZATION' },
    update: {},
    create: { name: 'ORGANIZATION' }
  })
  const vendorRole = await prisma.role.upsert({
    where: { name: 'VENDOR' },
    update: {},
    create: { name: 'VENDOR' }
  })

  // create an admin user if not exists
  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@tenderhub.local'
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Password123!'
  const existing = await prisma.user.findUnique({ where: { email: adminEmail } })
  if (!existing) {
    const hashed = await bcrypt.hash(adminPassword, 10)
    const user = await prisma.user.create({
      data: {
        email: adminEmail,
        fullName: 'TenderHub Admin',
        password: hashed,
        roleId: adminRole.id,
        emailVerified: new Date()
      }
    })
    console.log('Created admin user:', user.email)
  } else {
    console.log('Admin user already exists')
  }

  console.log({ adminRole, orgRole, vendorRole })
}

main()
  .catch((e) => console.error(e))
  .finally(async () => {
    await prisma.$disconnect()
  })
