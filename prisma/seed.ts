import { PrismaClient } from '@prisma/client'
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
  console.log({ adminRole, orgRole, vendorRole })
}

main()
  .catch((e) => console.error(e))
  .finally(async () => {
    await prisma.$disconnect()
  })
