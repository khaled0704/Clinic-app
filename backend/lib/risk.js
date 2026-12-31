const prisma = require("./prisma");

const DAY = 24 * 60 * 60 * 1000
const startOfDay = (d) =>new Date(d.getFullYear(), d.getMonth(), d.getDate());

async function getRisk(appointment){
    const { patient, patientId, date,createdAt} = appointment;
    const booked = startOfDay(createdAt);

    const features = {
        age: Math.floor((date-patient.birthDate) / (365.25 * DAY)),
        is_female: patient.gender === "FEMALE" ? 1: 0,
        waiting_days: Math.max(0, Math.round((startOfDay(date) - booked) / DAY)),
        previous_no_shows: await prisma.appointment.count({
            where : {patientId, status: "NO_SHOW", date: {lt: booked}},
        }),
    };
    try {
        const res = await fetch("http://localhost:8000/predict",{
            method: 'POST',
            headers: { 'Content-Type': 'application/json'},
            body: JSON.stringify(features),
            signal: AbortSignal.timeout(2000),
        });
        return res.ok ? await res.json() : null;
    } catch{
        return null;
    }
}
module.exports = getRisk;