const locationService = require("../services/locationService");
const { validateLocation, toLocation } = require("../models/locationModel");
const { handleError } = require("../middleware/errorHandler");

async function getAllLocations(req, res){
    try{
        const list = await locationService.getAllLocations();
        res.json(list);
    } catch(error) {
        handleError(res, error, "Erro ao buscar locais.");
    }
}

async function getLocationById(req, res){
    try{
        const item = await locationService.getLocationById(Number(req.params.id));

        if(!item){
            return res.status(404).json({ message: "Local não encontrado." });
        }

        res.json(item);
    } catch(error) {
        handleError(res, error, "Erro ao buscar local.");
    }
}

async function createLocation(req, res){
    const errors = validateLocation(req.body);

    if(errors.length > 0){
        console.warn("Dados inválidos (local):", errors);
        return res.status(400).json({ message: errors.join(" "), errors });
    }

    try{
        const item = await locationService.createLocation(toLocation(req.body));
        console.log("Local cadastrado:", item.id);
        res.status(201).json(item);
    } catch(error) {
        handleError(res, error, "Erro ao cadastrar local.");
    }
}

async function updateLocation(req, res){
    const errors = validateLocation(req.body);

    if(errors.length > 0){
        console.warn("Dados inválidos (local):", errors);
        return res.status(400).json({ message: errors.join(" "), errors });
    }

    try{
        const item = await locationService.updateLocation(Number(req.params.id), toLocation(req.body));
        console.log("Local atualizado:", item.id);
        res.json(item);
    } catch(error) {
        handleError(res, error, "Erro ao atualizar local.");
    }
}

async function deleteLocation(req, res){
    try{
        await locationService.deleteLocation(Number(req.params.id));
        console.log("Local excluído:", req.params.id);
        res.status(204).send();
    } catch(error) {
        handleError(res, error, "Erro ao excluir local.");
    }
}

module.exports = {
    getAllLocations,
    getLocationById,
    createLocation,
    updateLocation,
    deleteLocation
};
