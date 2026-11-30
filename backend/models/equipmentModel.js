const EQUIPMENT_STATUS = ["ativo", "manutencao", "inativo"];

function validateEquipment(data) {
    const errors = [];

    if (!data.name || data.name.trim() === "") {
        errors.push("Informe o nome do equipamento.");
    }
    if (!data.patrimony || data.patrimony.trim() === "") {
        errors.push("Informe o patrimônio.");
    }
    if (!data.categoryId) {
        errors.push("Selecione a categoria.");
    }
    if (!data.locationId) {
        errors.push("Selecione o local.");
    }
    if (!EQUIPMENT_STATUS.includes(data.status)) {
        errors.push("Status inválido.");
    }
    if (data.acquisitionDate && isNaN(new Date(data.acquisitionDate).getTime())) {
        errors.push("Data de aquisição inválida.");
    }

    return errors;
}

function toEquipment(data) {
    return {
        name: data.name.trim(),
        patrimony: data.patrimony.trim(),
        status: data.status,
        categoryId: Number(data.categoryId),
        locationId: Number(data.locationId),
        acquisitionDate: data.acquisitionDate ? new Date(data.acquisitionDate) : null
    };
}

module.exports = {
    EQUIPMENT_STATUS,
    validateEquipment,
    toEquipment
};
