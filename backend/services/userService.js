const prisma = require("../config/prisma");

async function findOrCreateUser(uid, email){
    const user = await prisma.user.findUnique({
        where: { email }
    });

    if (user) {
        if (!user.firebaseUid) {
            return await prisma.user.update({
                where: { id: user.id },
                data: { firebaseUid: uid }
            });
        }
        return user;
    }

    const role = email === process.env.ADMIN_EMAIL ? "admin" : "tecnico";
    console.log("Primeiro acesso, criando usuário:", email, role);

    return await prisma.user.create({
        data: {
            email,
            firebaseUid: uid,
            role
        }
    });
};

async function getAllUsers(){
    return await prisma.user.findMany({
        orderBy: { email: "asc" }
    });
};

async function createUser(data){
    return await prisma.user.create({
        data
    });
};

async function updateUser(id, data){
    return await prisma.user.update({
        where: { id },
        data
    });
};

async function deleteUser(id){
    return await prisma.user.delete({
        where: { id }
    });
};

module.exports = {
    findOrCreateUser,
    getAllUsers,
    createUser,
    updateUser,
    deleteUser
};
