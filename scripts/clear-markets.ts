import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🗑️  Clearing all markets...')

  const result = await prisma.market.deleteMany({})

  console.log(`✅ Deleted ${result.count} market(s)`)
  console.log('✅ Markets cleared!')
}

main()
  .catch((e) => {
    console.error('❌ Error clearing markets:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
