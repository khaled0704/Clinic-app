const getRisk = require('./lib/risk');
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('./lib/prisma');
const requireAuth = require('./middleware/auth');
const requireRole = require('./middleware/role');
const cookieParser = require('cookie-parser');
const app = express();
const PORT = 3000;

app.use(express.json());
app.use(cookieParser());
app.get('/api/health', (req,res)=>{
    res.json({ status: 'ok'});
});

app.get('/api/patients', requireAuth, async (req,res)=>{
    const patients = await prisma.patient.findMany();
    res.json(patients);
});

app.post('/api/patients', requireAuth, requireRole('ADMIN', 'RECEPTION'), async(req,res)=>{
    const {firstName, lastName, birthDate, gender, phone} = req.body || {};
    if (!firstName || !lastName || !birthDate ||!gender || !phone){
        return res.status(400).json({error: 'All fields are required'});
    }
    const patient = await prisma.patient.create({
        data: {firstName, lastName, birthDate: new Date(birthDate),gender,phone},
    });
    res.status(201).json(patient);
})

app.post('/api/login', async(req,res)=>{
    const {email,password} = req.body || {};
    if(!email || !password) {
        return res.status(400).json({error: 'Email and password are required'});
    }
    const user = await prisma.user.findUnique({where :{email} });
    const valid = user && (await bcrypt.compare(password,user.passwordHash));

    if (!valid){
        return res.status(401).json({error : 'Invalid email or password'});
    }

    const token = jwt.sign({userId: user.id, role: user.role}, process.env.JWT_SECRET,{expiresIn: '8h',});
    res.cookie('token',token,{
        httpOnly: true,
        sameSite: 'strict',
        secure: (false),
        maxAge: 8 * 60 * 60 * 1000,
    });
    res.json({role: user.role});
});

app.post('/api/users', requireAuth, requireRole('ADMIN'), async(req,res)=>{
    const {name,email,password,role} = req.body || {};
    if(!name || !email || !password || !role){
        return res.status(400).json({error: 'All fields are required'});
    }

    const passwordHash = await bcrypt.hash(password,10);
  try {
    const user = await prisma.user.create({
      data: { name, email, passwordHash, role },
    });
    res.status(201).json({ id: user.id, name: user.name, role: user.role });
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'Email already used' });
    }
    throw error;
  }
});

app.post('/api/appointments',requireAuth,requireRole('ADMIN','RECEPTION'), async (req,res)=>{
    const { patientId, doctorId, date} = req.body || {};
    if (!patientId || !doctorId ||!date){
        return res.status(400).json({error:'patientId,doctorId and date are required'});
    }
    if (!Number.isInteger(Number(patientId)) || !Number.isInteger(Number(doctorId)) || isNaN(Date.parse(date))) {
    return res.status(400).json({ error: 'Invalid patient, doctor or date' });
    }
    const patient = await prisma.patient.findUnique({where: {id:Number(patientId) } });
    if (!patient) {
        return res.status(404).json({error:'Patient not found'});
    }
    const doctor = await prisma.user.findUnique({where:{id:Number(doctorId)}});
    if (!doctor || doctor.role !== 'DOCTOR'){
        return res.status(400).json({error: 'This user is not a doctor'});
    }

    const taken = await prisma.appointment.findFirst({
        where: {doctorId: doctor.id, date:new Date(date),status:'SCHEDULED'},
    });
    if (taken){
        return res.status(409).json({error: 'this doctor is already booked at that time'});
    }
    const appointment = await prisma.appointment.create({
        data: {patientId: patient.id, doctorId: doctor.id, date: new Date(date)},
    });
    res.status(201).json(appointment);
});

app.get('/api/appointments', requireAuth, async(req,res)=>{
    const appointments = await prisma.appointment.findMany({
        where: req.user.role === 'DOCTOR' ? { doctorId: req.user.userId } : {},
        include:{
            patient: { select: { firstName: true, lastName: true, birthDate: true, gender: true } },
            doctor: {select: {name:true}},
            invoice: { select: { id: true } },
        },
        orderBy: {date:'asc'},
    });
    const withRisk = await Promise.all(
        appointments.map(async (a) => ({
            ...a,
            risk: a.status === "SCHEDULED" ? await getRisk(a) : null,
        }))
    );
    res.json(withRisk);
})

app.patch('/api/appointments/:id/status',requireAuth, async(req,res)=>{
    const id = Number(req.params.id);
    const { status } = req.body || {};
    const allowed = ['SCHEDULED', 'DONE', 'CANCELLED', 'NO_SHOW'];

    if(!Number.isInteger(id) || !allowed.includes(status)){
        return res.status(400).json({error:'Invalid id or status'});
    }

    const appointment = await prisma.appointment.findUnique({where: { id } });
    if (!appointment){
        return res.status(404).json({error : 'Appoinment not found'});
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
    
    const updated = await prisma.appointment.update({
        where: {id},
        data: {status},
    });
    res.json(updated);
});

app.get('/api/me', requireAuth,(req,res)=>{
    res.json(req.user);
});

app.post('/api/logout',(req,res)=>{
    res.clearCookie('token');
    res.json({message: 'Logged out'});
})

app.get('/api/doctors', requireAuth,async(req,res)=>{
    const doctors = await prisma.user.findMany({
        where: {role: 'DOCTOR'},
        select: {id:true,name:true},
    });
    res.json(doctors);
});

app.use('/api/invoices', require('./routes/invoices'));
app.use('/api/medicines',require('./routes/stock'));
app.use('/api/dashboard', require('./routes/dashboard'));

app.listen(PORT, ()=>{
    console.log(`Server running on http://localhost:${PORT}`);
});