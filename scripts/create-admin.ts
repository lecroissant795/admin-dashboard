import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const email = process.argv[2] || 'admin@example.com'
  const password = process.argv[3] || 'changeme123'
  const role = process.argv[4] || 'SUPER_ADMIN'

  console.log(`Creating admin user: ${email}`)
  console.log(`Role: ${role}`)

  const passwordHash = await bcrypt.hash(password, 12)

  try {
    const admin = await prisma.admin.create({
      data: {
        email,
        passwordHash,
        role: role as any,
        fullName: 'Admin User',
        isActive: true,
      },
    })

    console.log(`✅ Admin created successfully!`)
    console.log(`ID: ${admin.id}`)
    console.log(`Email: ${admin.email}`)
    console.log(`Role: ${admin.role}`)
    console.log(`\n⚠️  Please change the default password after first login!`)
  } catch (error: any) {
    if (error.code === 'P2002') {
      console.error(`❌ Admin with email ${email} already exists`)
    } else {
      console.error('❌ Error creating admin:', error)
    }
    process.exit(1)
  }
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
