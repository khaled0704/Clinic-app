const bcrypt = require('bcryptjs');
const prisma = require('../lib/prisma');
async function main(){
    const [email,password] = process.argv.slice(2);

    if(!email || !password){
        console.log("Usage: node scripts/create-admin.js <email> <password>");
        return ;
    }
    const passwordHash = await bcrypt.hash(password,10);
    const user = await prisma.user.create({
        data:{name:'Admin', email,passwordHash, role:'ADMIN'},
    });

    console.log('Admin created ', user.email,user.passwordHash);
}

main().finally(()=> prisma.$disconnect());