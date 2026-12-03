import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../db.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

export async function listCompanies(_req, res) {
  try {
    const companies = await prisma.company.findMany({
      include: { user: { select: { id: true, email: true } } },
      orderBy: { name: 'asc' },
    });
    res.json(
      companies.map((c) => ({
        id: c.userId,
        companyId: c.id,
        name: c.name,
        email: c.user.email,
        role: 'company',
      }))
    );
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
}

router.get('/companies', listCompanies);

router.get('/profile', authenticate, async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    include: { company: true, applicant: { include: { resumes: true } } },
  });
  if (!user) return res.status(404).json({ error: 'Пользователь не найден' });
  delete user.passhash;
  res.json(user);
});

router.post('/applicant-profile', authenticate, authorize('applicant'), async (req, res) => {
  try {
    const existing = await prisma.applicant.findUnique({ where: { userId: req.user.id } });
    if (existing) return res.json(existing);

    const parts = String(req.body?.name || '').trim().split(/\s+/).filter(Boolean);
    const applicant = await prisma.applicant.create({
      data: {
        userId: req.user.id,
        firstName: req.body?.firstName || parts[0] || '',
        lastName: req.body?.lastName || parts.slice(1).join(' ') || '',
        phone: req.body?.phone || '',
      },
    });
    res.status(201).json(applicant);
  } catch (e) {
    if (e?.code === 'P2002') return res.json({ ok: true });
    console.error(e);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
});

router.get('/', authorize('admin'), async (_req, res) => {
  const users = await prisma.user.findMany({
    select: { id: true, email: true, role: true, createdAt: true },
  });
  res.json(users);
});

router.get('/:id', authorize('admin'), async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: Number(req.params.id) },
    include: { company: true, applicant: true },
  });
  if (!user) return res.status(404).json({ error: 'Пользователь не найден' });
  delete user.passhash;
  res.json(user);
});

router.post('/', authorize('admin'), async (req, res) => {
  try {
    const { email, password, role } = req.body || {};
    if (!email || !password || !['applicant', 'company', 'admin'].includes(role)) {
      return res.status(400).json({ error: 'Некорректные данные' });
    }
    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) return res.status(409).json({ error: 'Email уже занят' });
    const user = await prisma.user.create({
      data: { email, passhash: bcrypt.hashSync(password, 10), role },
    });
    delete user.passhash;
    res.status(201).json(user);
  } catch (e) {
    if (e?.code === 'P2002') return res.status(409).json({ error: 'Email уже занят' });
    console.error(e);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
});

router.put('/:id', authenticate, async (req, res) => {
  const id = Number(req.params.id);
  const isAdmin = req.user.role === 'admin';
  if (!isAdmin && req.user.id !== id) {
    return res.status(403).json({ error: 'Можно изменять только свой профиль' });
  }
  const { email, password, role } = req.body || {};
  const data = {};
  if (email) data.email = email;
  if (password) data.passhash = bcrypt.hashSync(password, 10);
  if (role && isAdmin) data.role = role;
  try {
    const user = await prisma.user.update({ where: { id }, data });
    delete user.passhash;
    res.json(user);
  } catch (e) {
    if (e?.code === 'P2025') return res.status(404).json({ error: 'Пользователь не найден' });
    if (e?.code === 'P2002') return res.status(409).json({ error: 'Email уже занят' });
    console.error(e);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
});

router.delete('/:id', authorize('admin'), async (req, res) => {
  try {
    await prisma.user.delete({ where: { id: Number(req.params.id) } });
    res.json({ ok: true });
  } catch (e) {
    if (e?.code === 'P2025') return res.status(404).json({ error: 'Пользователь не найден' });
    console.error(e);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
});

export default router;
