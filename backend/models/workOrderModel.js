const WORK_ORDER_TYPES = ["preventiva", "corretiva"];
const WORK_ORDER_PRIORITIES = ["baixa", "media", "alta"];
const WORK_ORDER_STATUS = ["aberta", "andamento", "concluida"];

function validateWorkOrder(data) {
    const errors = [];

    if (!data.equipmentId) {
        errors.push("Selecione o equipamento.");
    }
    if (!data.technicianId) {
        errors.push("Selecione o técnico.");
    }
    if (!data.description || data.description.trim() === "") {
        errors.push("Informe a descrição do problema ou serviço.");
    }
    if (!WORK_ORDER_TYPES.includes(data.type)) {
        errors.push("Tipo inválido.");
    }
    if (!WORK_ORDER_PRIORITIES.includes(data.priority)) {
        errors.push("Prioridade inválida.");
    }
    if (!data.openDate || isNaN(new Date(data.openDate).getTime())) {
        errors.push("Informe a data de abertura.");
    }

    return errors;
}

function toWorkOrder(data) {
    return {
        equipmentId: Number(data.equipmentId),
        technicianId: Number(data.technicianId),
        description: data.description.trim(),
        type: data.type,
        priority: data.priority,
        openDate: new Date(data.openDate)
    };
}

module.exports = {
    WORK_ORDER_STATUS,
    validateWorkOrder,
    toWorkOrder
};
