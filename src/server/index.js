import express from 'express';
import 'dotenv/config';

import authRouter from './routes/auth.js';
import userRouter, { listCompanies } from './routes/users.js';
import vacancyRouter from './routes/vacancies.js';
import resumeRouter from './routes/resumes.js';
import responseRouter from './routes/responses.js';
import applicationRouter from './routes/applications.js';
import { companyRouter } from './routes/companies.js';
import { reviewRouter } from './routes/reviews.js';
import { prisma } from './db.js';

const app = express();
app.use(express.json());

app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', req.headers.origin || '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

app.get('/health', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: 'ok', database: 'connected' });
  } catch (e) {
    res.status(500).json({ status: 'error', database: String(e.message || e) });
  }
});

app.use('/auth', authRouter);
app.use('/user', userRouter);
app.use('/vacancies', vacancyRouter);
app.use('/resume', resumeRouter);
app.use('/response', responseRouter);
app.use('/applications', applicationRouter);
app.use('/company', companyRouter);
app.use('/review', reviewRouter);
app.get('/users', listCompanies);

app.use((_req, res) => res.status(404).json({ error: 'Маршрут не найден' }));

const PORT = process.env.API_PORT || 4000;
app.listen(PORT, () => console.log(`FindJob API запущен: http://localhost:${PORT}`));
