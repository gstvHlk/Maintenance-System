const prisma = require("../config/prisma");

async function getIndicators(){
    const activeEquips = await prisma.equipment.count({
        where: { status: "ativo" }
    });

    const inMaintenance = await prisma.equipment.count({
        where: { status: "manutencao" }
    });

    const preventiveMaintenance = await prisma.workOrder.count({
        where: { type: "preventiva" }
    });

    const openWorkOrders = await prisma.workOrder.count({
        where: { status: { not: "concluida" } }
    });

    return {
        activeEquips,
        inMaintenance,
        preventiveMaintenance,
        openWorkOrders
    };
};

module.exports = {
    getIndicators
};
