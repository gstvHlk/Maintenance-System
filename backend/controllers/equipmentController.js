const equipmentService = require("../services/equipmentService");
const storageService = require("../services/storageService");
const { validateEquipment, toEquipment } = require("../models/equipmentModel");
const { handleError } = require("../middleware/errorHandler");

async function getAllEquipments(req, res){
    try{
        const equipments = await equipmentService.getAllEquipments(req.query.search);
        res.json(equipments);
    } catch(error) {
        handleError(res, error, "Erro ao buscar equipamentos.");
    }
}

async function getEquipmentById(req, res){
    try{
        const equipment = await equipmentService.getEquipmentById(Number(req.params.id));

        if(!equipment){
            return res.status(404).json({ message: "Equipamento não encontrado." });
        }

        res.json(equipment);
    } catch(error) {
        handleError(res, error, "Erro ao buscar equipamento.");
    }
}

async function createEquipment(req, res){
    const errors = validateEquipment(req.body);

    if(errors.length > 0){
        console.warn("Dados inválidos (equipamento):", errors);
        return res.status(400).json({ message: errors.join(" "), errors });
    }

    try{
        let equipment = await equipmentService.createEquipment(toEquipment(req.body));

        if(req.file){
            const photoUrl = await storageService.uploadEquipmentPhoto(equipment.id, req.file);
            equipment = await equipmentService.updateEquipment(equipment.id, { photoUrl });
        }

        console.log("Equipamento cadastrado:", equipment.id);
        res.status(201).json(equipment);
    } catch(error) {
        handleError(res, error, "Erro ao cadastrar equipamento.");
    }
}

async function updateEquipment(req, res){
    const errors = validateEquipment(req.body);

    if(errors.length > 0){
        console.warn("Dados inválidos (equipamento):", errors);
        return res.status(400).json({ message: errors.join(" "), errors });
    }

    try{
        const id = Number(req.params.id);
        const data = toEquipment(req.body);

        if(req.file){
            data.photoUrl = await storageService.uploadEquipmentPhoto(id, req.file);
        }

        const equipment = await equipmentService.updateEquipment(id, data);
        console.log("Equipamento atualizado:", equipment.id);
        res.json(equipment);
    } catch(error) {
        handleError(res, error, "Erro ao atualizar equipamento.");
    }
}

async function deleteEquipment(req, res){
    try{
        await equipmentService.deleteEquipment(Number(req.params.id));
        console.log("Equipamento excluído:", req.params.id);
        res.status(204).send();
    } catch(error) {
        handleError(res, error, "Erro ao excluir equipamento.");
    }
}

async function getEquipmentHistory(req, res){
    try{
        const history = await equipmentService.getEquipmentHistory(Number(req.params.id));
        res.json(history);
    } catch(error) {
        handleError(res, error, "Erro ao buscar histórico do equipamento.");
    }
}

module.exports = {
    getAllEquipments,
    getEquipmentById,
    createEquipment,
    updateEquipment,
    deleteEquipment,
    getEquipmentHistory
};
