const express = require('express');
const bcrypt = require('bcryptjs');
const prisma = require('../lib/prisma');
const requireAuth = require('../middleware/auth');
const requireRole = require('../middleware/role');

const router = express.Router();

router.post('/', requireAuth, requireRole('ADMIN'), async (req, res) => {
  const { name, email, password, role } = req.body || {};
  if (!name || !email || !password || !role) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  const passwordHash = await bcrypt.hash(password, 10);
  try {
    const user = await prisma.user.create({ data: { name, email, passwordHash, role } });
    res.status(201).json({ id: user.id, name: user.name, role: user.role });
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'Email already used' });
    }
    throw error;
  }
});

module.exports = router;