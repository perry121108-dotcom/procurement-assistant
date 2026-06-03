import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { PrismaClient } from '@prisma/client';
import { buildApp } from './app';
import { createPrismaRepo } from './repo.prisma';
import { registerStatic } from './static';

async function main(): Promise<void> {
  const prisma = new PrismaClient();
  const app = await buildApp(createPrismaRepo(prisma));

  const distDir = resolve(process.cwd(), 'dist');
  const servesSpa = existsSync(resolve(distDir, 'index.html'));
  if (servesSpa) await registerStatic(app, distDir);

  const port = Number(process.env.PORT ?? 5181);
  await app.listen({ port, host: '0.0.0.0' });
  const what = servesSpa ? 'app + API' : 'API (run `npm run build` to also serve the SPA)';
  // eslint-disable-next-line no-console
  console.log(`[server] procurement ${what} on http://localhost:${port}`);
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exit(1);
});
