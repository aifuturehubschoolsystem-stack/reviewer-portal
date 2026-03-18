
import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function main() {
  const userCount = await prisma.user.count()
  const studentCount = await prisma.user.count({ where: { role: 'STUDENT' } })
  const users = await prisma.user.findMany({
    take: 5,
    select: { id: true, username: true, role: true }
  })
  console.log({ userCount, studentCount, users })
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
