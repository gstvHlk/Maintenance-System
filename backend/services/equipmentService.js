const prisma = require("../config/prisma");

async function getAllEquipments(search){
    const where = search
        ? {
            OR: [
                { name: { contains: search, mode: "insensitive" } },
                { patrimony: { contains: search, mode: "insensitive" } }
            ]
        }
        : {};

    return await prisma.equipment.findMany({
        where,
        include: { category: true, location: true },
        orderBy: { id: "desc" }
    });
};

async function getEquipmentById(id){
    return await prisma.equipment.findUnique({
        where: { id },
        include: { category: true, location: true }
    });
};

async function createEquipment(data){
    return await prisma.equipment.create({
        data
    });
};

async function updateEquipment(id, data){
    return await prisma.equipment.update({
        where: { id },
        data
    });
};

async function deleteEquipment(id){
    return await prisma.equipment.delete({
        where: { id }
    });
};

async function getEquipmentHistory(id){
    return await prisma.workOrder.findMany({
        where: { equipmentId: id },
        include: { technician: true },
        orderBy: { openDate: "desc" }
    });
};

module.exports = {
    getAllEquipments,
    getEquipmentById,
    createEquipment,
    updateEquipment,
    deleteEquipment,
    getEquipmentHistory
};
