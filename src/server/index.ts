import { PrismaClient } from '@prisma/client';
import { buildApp } from './app';
import { createPrismaRepo } from './repo.prisma';

async function main(): Promise<void> {
  const prisma = new PrismaClient();
  const app = await buildApp(createPrismaRepo(prisma));
  const port = Number(process.env.PORT ?? 5181);
  await app.listen({ port, host: '0.0.0.0' });
  // eslint-disable-next-line no-console
  console.log(`[server] procurement API listening on http://localhost:${port}`);
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exit(1);
});
