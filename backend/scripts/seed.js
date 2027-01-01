const bcrypt = require('bcryptjs');
const prisma = require('../lib/prisma');

// A date relative to today, so the demo always looks current
function at(dayOffset, hour) {
  const d = new Date();
  d.setDate(d.getDate() + dayOffset);
  d.setHours(hour, 0, 0, 0);
  return d;
}

async function main() {
  // Safety: never wipe a database that is not on this PC
  if (!/localhost|127\.0\.0\.1/.test(process.env.DATABASE_URL || '')) {
    throw new Error('Refusing to seed: this is not a local database');
  }
  const password = process.env.SEED_PASSWORD;
  if (!password || password.length < 8) {
    throw new Error('Set SEED_PASSWORD (8 characters or more) first');
  }

  // Delete children before parents, because of the foreign keys
  await prisma.$transaction([
    prisma.stockMovement.deleteMany(),
    prisma.invoice.deleteMany(),
    prisma.appointment.deleteMany(),
    prisma.medicine.deleteMany(),
    prisma.patient.deleteMany(),
    prisma.user.deleteMany(),
  ]);

  const passwordHash = await bcrypt.hash(password, 10);
  const user = (name, email, role) => prisma.user.create({ data: { name, email, role, passwordHash } });

  const admin = await user('Admin', 'admin@clinic.test', 'ADMIN');
  await user('Reception', 'reception@clinic.test', 'RECEPTION');
  const dr1 = await user('Dr Mansour', 'doctor1@clinic.test', 'DOCTOR');
  const dr2 = await user('Dr Trabelsi', 'doctor2@clinic.test', 'DOCTOR');

  const people = [
    ['Amira', 'Ben Salah', '2004-03-12', 'FEMALE'],
    ['Youssef', 'Gharbi', '1988-11-02', 'MALE'],
    ['Salma', 'Jaziri', '1995-06-25', 'FEMALE'],
    ['Mehdi', 'Chaabane', '1972-01-30', 'MALE'],
    ['Ines', 'Khelifi', '2012-09-08', 'FEMALE'],
    ['Karim', 'Saidi', '1960-04-17', 'MALE'],
    ['Nour', 'Hamdi', '2000-12-05', 'FEMALE'],
    ['Anis', 'Dridi', '1983-07-21', 'MALE'],
  ];
  const p = [];
  for (const [i, [firstName, lastName, birthDate, gender]] of people.entries()) {
    p.push(await prisma.patient.create({
      data: { firstName, lastName, gender, birthDate: new Date(birthDate), phone: `0000000${i + 1}` },
    }));
  }

  const visit = (patient, doctor, day, hour, status = 'SCHEDULED') =>
    prisma.appointment.create({
      data: { patientId: patient.id, doctorId: doctor.id, date: at(day, hour), status },
    });

  // Past
  const v1 = await visit(p[1], dr1, -12, 9, 'DONE');
  const v2 = await visit(p[3], dr2, -9, 10, 'DONE');
  await visit(p[0], dr1, -8, 11, 'NO_SHOW');
  await visit(p[0], dr1, -5, 11, 'NO_SHOW');
  const v3 = await visit(p[2], dr2, -3, 14, 'DONE');
  await visit(p[5], dr1, -2, 15, 'CANCELLED');
  await visit(p[7], dr2, -1, 9, 'DONE');
  // Today
  await visit(p[4], dr1, 0, 8, 'DONE');
  await visit(p[5], dr1, 0, 15);
  await visit(p[6], dr2, 0, 16);
  // Upcoming
  await visit(p[1], dr1, 2, 9);
  await visit(p[2], dr2, 4, 10);
  await visit(p[0], dr1, 45, 10);

  const invoice = (v, amount, paid) =>
    prisma.invoice.create({
      data: { appointmentId: v.id, amount, ...(paid && { status: 'PAID', paidAt: new Date() }) },
    });
  await invoice(v1, '60.000', true);
  await invoice(v2, '80.000', true);
  await invoice(v3, '75.500', false);

  const medicine = async (name, minQuantity, moves) => {
    const quantity = moves.reduce((sum, [change]) => sum + change, 0);
    const m = await prisma.medicine.create({ data: { name, minQuantity, quantity } });
    for (const [change, reason] of moves) {
      await prisma.stockMovement.create({ data: { medicineId: m.id, change, reason, userId: admin.id } });
    }
  };
  await medicine('Paracetamol 500 mg', 20, [[50, 'Delivery'], [-38, 'Given to patients']]);
  await medicine('Amoxicillin 1 g', 10, [[40, 'Delivery'], [-6, 'Given to patients']]);
  await medicine('Ibuprofen 400 mg', 10, [[30, 'Delivery']]);

  console.log('Seed done: 4 accounts, 8 patients, 13 visits, 3 invoices, 3 medicines');
}

main()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());