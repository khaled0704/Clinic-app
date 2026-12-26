const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('./lib/prisma');
const requireAuth = require('./middleware/auth');

const app = express();
const PORT = 3000;

app.use(express.json());

app.get('/api/health', (req,res)=>{
    res.json({ status: 'ok'});
});

app.get('/api/patients', requireAuth, async (req,res)=>{
    const patients = await prisma.patient.findMany();
    res.json(patients);
});

app.post('/api/patients', requireAuth, async(req,res)=>{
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
    res.json({token});
});

app.listen(PORT, ()=>{
    console.log(`Server running on http://localhost:${PORT}`);
});