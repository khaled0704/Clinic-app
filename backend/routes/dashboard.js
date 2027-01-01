const express = require('express');
const prisma = require('../lib/prisma');
const requireAuth = require('../middleware/auth');
const requireRole = require('../middleware/role');

const router = express.Router();
router.use(requireAuth, requireRole('ADMIN', 'RECEPTION'));

router.get('/', async (req, res) => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);

  const [patients, today, done, noShow, unpaid, lowStock] = await Promise.all([
    prisma.patient.count(),
    prisma.appointment.count({ where: { date: { gte: start, lt: end }, status: { not: 'CANCELLED' } } }),
    prisma.appointment.count({ where: { status: 'DONE' } }),
    prisma.appointment.count({ where: { status: 'NO_SHOW' } }),
    prisma.invoice.aggregate({ where: { status: 'UNPAID' }, _sum: { amount: true } }),
    prisma.medicine.count({ where: { quantity: { lt: prisma.medicine.fields.minQuantity } } }),
  ]);

  const closed = done + noShow;

  res.json({
    patients,
    today,
    noShowRate: closed ? Math.round((noShow / closed) * 100) : 0,
    unpaid: Number(unpaid._sum.amount || 0),
    lowStock,
  });
});

module.exports = router;