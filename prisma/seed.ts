import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';

const connectionString = process.env.DATABASE_URL;
const pool = new pg.Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  await prisma.task.deleteMany();
  await prisma.column.deleteMany();

  const backlog = await prisma.column.create({ data: { title: 'Backlog', order: 0 } });
  const doing = await prisma.column.create({ data: { title: 'In Progress', order: 1 } });
  const done = await prisma.column.create({ data: { title: 'Done', order: 2 } });

  await prisma.task.create({
    data: { title: 'Setup MCP infrastructure', columnId: done.id, priority: 'high' }
  });

  console.log('Seed completed successfully.');
}

main().finally(() => prisma.$disconnect());