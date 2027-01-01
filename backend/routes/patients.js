const express = require('express');
const prisma = require('../lib/prisma');
const requireAuth = require('../middleware/auth');
const requireRole = require('../middleware/role');

const router = express.Router();

router.get('/', requireAuth, async (req, res) => {
  const patients = await prisma.patient.findMany();
  res.json(patients);
});

router.post('/', requireAuth, requireRole('ADMIN', 'RECEPTION'), async (req, res) => {
  const { firstName, lastName, birthDate, gender, phone } = req.body || {};
  if (!firstName || !lastName || !birthDate || !gender || !phone) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  const patient = await prisma.patient.create({
    data: { firstName, lastName, birthDate: new Date(birthDate), gender, phone },
  });
  res.status(201).json(patient);
});

module.exports = router;