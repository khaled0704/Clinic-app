const express = require('express');
const prisma = require('../lib/prisma');
const requireAuth = require('../middleware/auth');
const requireRole = require('../middleware/role');

const router = express.Router();
router.use(requireAuth, requireRole('ADMIN', 'RECEPTION'));

router.get('/', async (req, res) => {
  const medicines = await prisma.medicine.findMany({ orderBy: { name: 'asc' } });
  res.json(medicines);
});

router.post('/', async (req, res) => {
  const name = String(req.body?.name || '').trim();
  const minQuantity = Number(req.body?.minQuantity);

  if (!name || !Number.isInteger(minQuantity) || minQuantity < 0) {
    return res.status(400).json({ error: 'Invalid name or minimum' });
  }

  try {
    const medicine = await prisma.medicine.create({ data: { name, minQuantity } });
    res.status(201).json(medicine);
  } catch (error) {
    if (error.code === 'P2002') return res.status(409).json({ error: 'Medicine already exists' });
    throw error;
  }
});

router.post('/:id/movements', async (req, res) => {
  const id = Number(req.params.id);
  const change = Number(req.body?.change);
  const reason = String(req.body?.reason || '').trim();

  if (!Number.isInteger(id) || !Number.isInteger(change) || change === 0 || !reason) {
    return res.status(400).json({ error: 'Invalid quantity or reason' });
  }

  const done = await prisma.$transaction(async (tx) => {
    const result = await tx.medicine.updateMany({
      where: { id, quantity: { gte: -change } },
      data: { quantity: { increment: change } },
    });
    if (result.count === 0) return false;

    await tx.stockMovement.create({
      data: { medicineId: id, change, reason, userId: req.user.userId },
    });
    return true;
  });

  if (!done) return res.status(409).json({ error: 'Not enough stock, or medicine not found' });
  res.status(201).json({ message: 'Stock updated' });
});

router.get('/:id/movements', async(req,res)=>{
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({error:"Invalid id"});
  const movements = await prisma.stockMovement.findMany({
    where: {medicineId: id},
    select: {change: true, reason: true, createdAt: true, user:{select:{name:true}}},
    orderBy: {createdAt: 'desc'},
  });
  res.json(movements);
});

module.exports = router;