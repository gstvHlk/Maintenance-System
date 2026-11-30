const prisma = require("../config/prisma");

const include = {
    equipment: { include: { location: true } },
    technician: true
};

async function getAllWorkOrders(filters){
    const where = {};

    if (filters.status) {
        where.status = filters.status;
    }
    if (filters.equipmentId) {
        where.equipmentId = Number(filters.equipmentId);
    }
    if (filters.type) {
        where.type = filters.type;
    }

    return await prisma.workOrder.findMany({
        where,
        include,
        orderBy: { id: "desc" }
    });
};

async function getHistory(filters){
    const where = { status: "concluida" };

    if (filters.equipmentId) {
        where.equipmentId = Number(filters.equipmentId);
    }
    if (filters.type) {
        where.type = filters.type;
    }
    if (filters.from || filters.to) {
        where.closeDate = {};
        if (filters.from) {
            where.closeDate.gte = new Date(filters.from);
        }
        if (filters.to) {
            where.closeDate.lte = new Date(filters.to + "T23:59:59");
        }
    }

    return await prisma.workOrder.findMany({
        where,
        include,
        orderBy: { closeDate: "desc" }
    });
};

async function getWorkOrderById(id){
    return await prisma.workOrder.findUnique({
        where: { id },
        include
    });
};

async function createWorkOrder(data){
    const workOrder = await prisma.workOrder.create({
        data
    });

    await prisma.equipment.update({
        where: { id: data.equipmentId },
        data: { status: "manutencao" }
    });

    return workOrder;
};

async function updateWorkOrder(id, data){
    return await prisma.workOrder.update({
        where: { id },
        data
    });
};

async function updateStatus(id, status){
    return await prisma.workOrder.update({
        where: { id },
        data: { status }
    });
};

async function concludeWorkOrder(id, solution){
    const workOrder = await prisma.workOrder.update({
        where: { id },
        data: {
            status: "concluida",
            closeDate: new Date(),
            solution
        }
    });

    const openOrders = await prisma.workOrder.count({
        where: {
            equipmentId: workOrder.equipmentId,
            status: { not: "concluida" }
        }
    });

    if (openOrders === 0) {
        await prisma.equipment.update({
            where: { id: workOrder.equipmentId },
            data: { status: "ativo" }
        });
    }

    return workOrder;
};

async function deleteWorkOrder(id){
    return await prisma.workOrder.delete({
        where: { id }
    });
};

module.exports = {
    getAllWorkOrders,
    getHistory,
    getWorkOrderById,
    createWorkOrder,
    updateWorkOrder,
    updateStatus,
    concludeWorkOrder,
    deleteWorkOrder
};
