const technicianService = require("../services/technicianService");
const { validateTechnician, toTechnician } = require("../models/technicianModel");
const { handleError } = require("../middleware/errorHandler");

async function getAllTechnicians(req, res){
    try{
        const list = await technicianService.getAllTechnicians();
        res.json(list);
    } catch(error) {
        handleError(res, error, "Erro ao buscar técnicos.");
    }
}

async function getTechnicianById(req, res){
    try{
        const item = await technicianService.getTechnicianById(Number(req.params.id));

        if(!item){
            return res.status(404).json({ message: "Técnico não encontrado." });
        }

        res.json(item);
    } catch(error) {
        handleError(res, error, "Erro ao buscar técnico.");
    }
}

async function createTechnician(req, res){
    const errors = validateTechnician(req.body);

    if(errors.length > 0){
        console.warn("Dados inválidos (técnico):", errors);
        return res.status(400).json({ message: errors.join(" "), errors });
    }

    try{
        const item = await technicianService.createTechnician(toTechnician(req.body));
        console.log("Técnico cadastrado:", item.id);
        res.status(201).json(item);
    } catch(error) {
        handleError(res, error, "Erro ao cadastrar técnico.");
    }
}

async function updateTechnician(req, res){
    const errors = validateTechnician(req.body);

    if(errors.length > 0){
        console.warn("Dados inválidos (técnico):", errors);
        return res.status(400).json({ message: errors.join(" "), errors });
    }

    try{
        const item = await technicianService.updateTechnician(Number(req.params.id), toTechnician(req.body));
        console.log("Técnico atualizado:", item.id);
        res.json(item);
    } catch(error) {
        handleError(res, error, "Erro ao atualizar técnico.");
    }
}

async function deleteTechnician(req, res){
    try{
        await technicianService.deleteTechnician(Number(req.params.id));
        console.log("Técnico excluído:", req.params.id);
        res.status(204).send();
    } catch(error) {
        handleError(res, error, "Erro ao excluir técnico.");
    }
}

module.exports = {
    getAllTechnicians,
    getTechnicianById,
    createTechnician,
    updateTechnician,
    deleteTechnician
};
