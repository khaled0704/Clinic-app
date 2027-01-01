const express = require('express');
const prisma = require('../lib/prisma');
const getRisk = require('../lib/risk');
const requireAuth = require('../middleware/auth');
const requireRole = require('../middleware/role');

const router = express.Router();

router.get('/', requireAuth, async (req, res) => {
  const appointments = await prisma.appointment.findMany({
    where: req.user.role === 'DOCTOR' ? { doctorId: req.user.userId } : {},
    include: {
      patient: { select: { firstName: true, lastName: true, birthDate: true, gender: true } },
      doctor: { select: { name: true } },
      invoice: { select: { id: true } },
    },
    orderBy: { date: 'asc' },
  });
  const withRisk = await Promise.all(
    appointments.map(async (a) => ({
      ...a,
      risk: a.status === 'SCHEDULED' ? await getRisk(a) : null,
    }))
  );
  res.json(withRisk);
});

router.post('/', requireAuth, requireRole('ADMIN', 'RECEPTION'), async (req, res) => {
  const { patientId, doctorId, date } = req.body || {};
  if (!patientId || !doctorId || !date) {
    return res.status(400).json({ error: 'patientId, doctorId and date are required' });
  }
  if (!Number.isInteger(Number(patientId)) || !Number.isInteger(Number(doctorId)) || isNaN(Date.parse(date))) {
    return res.status(400).json({ error: 'Invalid patient, doctor or date' });
  }
  const patient = await prisma.patient.findUnique({ where: { id: Number(patientId) } });
  if (!patient) {
    return res.status(404).json({ error: 'Patient not found' });
  }
  const doctor = await prisma.user.findUnique({ where: { id: Number(doctorId) } });
  if (!doctor || doctor.role !== 'DOCTOR') {
    return res.status(400).json({ error: 'This user is not a doctor' });
  }
  const taken = await prisma.appointment.findFirst({
    where: { doctorId: doctor.id, date: new Date(date), status: 'SCHEDULED' },
  });
  if (taken) {
    return res.status(409).json({ error: 'This doctor is already booked at that time' });
  }
  const appointment = await prisma.appointment.create({
    data: { patientId: patient.id, doctorId: doctor.id, date: new Date(date) },
  });
  res.status(201).json(appointment);
});

router.patch('/:id/status', requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  const { status } = req.body || {};
  const allowed = ['SCHEDULED', 'DONE', 'CANCELLED', 'NO_SHOW'];

  if (!Number.isInteger(id) || !allowed.includes(status)) {
    return res.status(400).json({ error: 'Invalid id or status' });
  }
  const appointment = await prisma.appointment.findUnique({ where: { id } });
  if (!appointment) {
    return res.status(404).json({ error: 'Appointment not found' });
  }
  if (req.user.role === 'DOCTOR' && appointment.doctorId !== req.user.userId) {
    return res.status(403).json({ error: 'This is not your appointment' });
  }
  if (appointment.status !== 'SCHEDULED') {
    return res.status(409).json({ error: 'This appointment is already closed' });
  }
  if ((status === 'DONE' || status === 'NO_SHOW') && appointment.date > new Date()) {
    return res.status(400).json({ error: 'This appointment has not happened yet' });
  }
  const updated = await prisma.appointment.update({ where: { id }, data: { status } });
  res.json(updated);
});

module.exports = router;