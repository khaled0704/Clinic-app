const express = require('express');
const prisma = require('./lib/prisma');

const app = express();
const PORT = 3000;

app.use(express.json());

app.get('/api/health', (req,res)=>{
    res.json({ status: 'ok'});
});

app.get('/api/patients', async (req,res)=>{
    const patients = await prisma.patient.findMany();
    res.json(patients);
});

app.post('/api/patients', async(req,res)=>{
    const {firstName, lastName, birthDate, gender, phone} = req.body || {};
    if (!firstName || !lastName || !birthDate ||!gender || !phone){
        return res.status(400).json({error: 'All fields are required'});
    }
    const patient = await prisma.patient.create({
        data: {firstName, lastName, birthDate: new Date(birthDate),gender,phone},
    });
    res.status(201).json(patient);
})


app.listen(PORT, ()=>{
    console.log(`Server running on http://localhost:${PORT}`);
});