
import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function main() {
  const userCount = await prisma.user.count()
  const studentCount = await prisma.user.count({ where: { role: 'STUDENT' } })
  const taskCount = await prisma.task.count()
  const submissionCount = await prisma.userTask.count()
  const allUsers = await prisma.user.findMany({
    select: { id: true, username: true, role: true }
  })
  console.log({ userCount, studentCount, taskCount, submissionCount, allUsers })
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
