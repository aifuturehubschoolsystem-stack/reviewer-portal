
import { PrismaClient } from '@prisma/client'
import fs from 'fs'
import path from 'path'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  // 1. Clear existing data (optional, but good for fresh start)
  // await prisma.userTask.deleteMany()
  // await prisma.task.deleteMany()
  // await prisma.user.deleteMany({ where: { role: 'STUDENT' } })

  // 2. Read tasks from rehan_dashboard_clone (mocking the import)
  // Since I can't easily import from another project's ts file in a standalone script without setup,
  // I'll define some core tasks or use the ones I've already seen.
  
  const tasksData = [
    { dayNumber: 1, title: "Discuss How to Master Time Management", taskType: "Talk with Call Annie", points: 10 },
    { dayNumber: 1, title: "Post with ChatGPT - Quote 1", taskType: "Post with ChatGPT", points: 5 },
    { dayNumber: 1, title: "Add 5 mutual friends on Facebook", taskType: "Mutual Friends (Facebook)", points: 5 },
    { dayNumber: 2, title: "Post with ChatGPT - Quote 2", taskType: "Post with ChatGPT", points: 5 },
    { dayNumber: 2, title: "Song Creation - کراچی کی لہریں", taskType: "Song Creation", points: 15 },
  ]

  console.log('Upserting tasks...')
  for (const t of tasksData) {
    await prisma.task.upsert({
      where: { id: t.title }, // This is a bit risky but good for seeding
      update: {},
      create: {
        id: t.title.toLowerCase().replace(/ /g, '-'),
        ...t
      }
    }).catch(e => console.log(`Skipping task ${t.title}: already exists or error`))
  }

  // 3. Create some students
  const passwordHash = await bcrypt.hash('Password123!', 12)
  
  const students = [
    { username: 'rafey', email: 'rafey@example.com', displayName: 'Rafey', isPremium: true },
    { username: 'testuser', email: 'testuser@example.com', displayName: 'Test User', isPremium: false },
    { username: 'testuser2', email: 'testuser2@example.com', displayName: 'Test User 2', isPremium: false },
  ]

  console.log('Upserting students...')
  for (const s of students) {
    await prisma.user.upsert({
      where: { username: s.username },
      update: {},
      create: {
        ...s,
        passwordHash,
        role: 'STUDENT',
      }
    })
  }

  // 4. Create some pending tasks for them to review
  const allStudents = await prisma.user.findMany({ where: { role: 'STUDENT' } })
  const allTasks = await prisma.task.findMany()

  if (allStudents.length > 0 && allTasks.length > 0) {
    console.log('Creating some dummy submissions...')
    for (const student of allStudents) {
      // Give each student 2 pending tasks
      for (let i = 0; i < 2; i++) {
        const task = allTasks[i % allTasks.length]
        await prisma.userTask.create({
          data: {
            studentId: student.id,
            taskId: task.id,
            reviewStatus: 'PENDING',
            content: `Submission for ${task.title} by ${student.displayName}`,
            submittedAt: new Date(),
          }
        }).catch(() => {}) // Ignore if already exists
      }
    }
  }

  console.log('Seeding complete!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
