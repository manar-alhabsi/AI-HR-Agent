import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  CERTIFICATIONS,
  DEFAULT_SALARY_RANGES,
  DEPARTMENTS,
  FICTIONAL_EMPLOYEES,
  GRADE_DEFINITIONS,
  JOB_CATALOGUE,
} from './src/lib/bankMuscatData.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/bootstrap', (_req, res) => {
    res.json({
      grades: GRADE_DEFINITIONS,
      defaultSalaryRanges: DEFAULT_SALARY_RANGES,
      departments: DEPARTMENTS,
      jobCatalogue: JOB_CATALOGUE,
      certifications: CERTIFICATIONS,
      employees: FICTIONAL_EMPLOYEES,
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
