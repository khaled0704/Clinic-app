const express = require('express');
const prisma = require('../lib/prisma');
const requireAuth = require('../middleware/auth');
const requireRole = require('../middleware/role');

const router = express.Router();
router.use(requireAuth, requireRole('ADMIN', 'RECEPTION'));

router.get('/', async (req,res) =>{
    const invoices = await prisma.invoice.findMany({
        include: {
            appointment: {
                select: {date: true, patient: {select: {firstName: true, lastName:true}}},
            },
        },
        orderBy:{ createdAt: 'desc'},
    });
    res.json(invoices);
});

router.post('/', async(req,res)=>{
    const appointmentId = Number(req.body?.appointmentId);
    const amount = Number(req.body?.amount);

    if (!Number.isInteger(appointmentId) || !(amount > 0 && amount < 1000000)){
        return res.status(400).json({error: 'Invalid appointment or amount'});
    }
    const appointment = await prisma.appointment.findUnique({
        where: {id: appointmentId},
        include: {invoice: true},
    });

    if (!appointment) return res.status(404).json({error: 'Appointment not found'});
    if (appointment.status !== 'DONE'){
        return res.status(409).json({error: 'Only done appointments can b invoiced'});
    }
    if (appointment.invoice){
        return res.status(409).json({error: 'this appointment already has an invoice'});
    }
    const invoice = await prisma.invoice.create({data: {appointmentId,amount}});
    res.status(201).json(invoice);   
});

router.patch('/:id/pay', async(req,res) =>{
    const id = Number(req.params.id);
    if(!Number.isInteger(id)) return res.status(400).json({error: 'Invalid id'});

    const result = await prisma.invoice.updateMany({
        where: {id, status: 'UNPAID'},
        data: {status: 'PAID', paidAt: new Date()},
    });
    if (result.count === 0) return res.status(409).json({error:'Not found or already paid'});
    res.json({message: 'Paid'});
})

module.exports = router;