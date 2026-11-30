const workOrderService = require("../services/workOrderService");
const { validateWorkOrder, toWorkOrder, WORK_ORDER_STATUS } = require("../models/workOrderModel");
const { handleError } = require("../middleware/errorHandler");

async function getAllWorkOrders(req, res){
    try{
        const workOrders = await workOrderService.getAllWorkOrders(req.query);
        res.json(workOrders);
    } catch(error) {
        handleError(res, error, "Erro ao buscar ordens de serviço.");
    }
}

async function getHistory(req, res){
    try{
        const history = await workOrderService.getHistory(req.query);
        res.json(history);
    } catch(error) {
        handleError(res, error, "Erro ao buscar histórico de manutenções.");
    }
}

async function getWorkOrderById(req, res){
    try{
        const workOrder = await workOrderService.getWorkOrderById(Number(req.params.id));

        if(!workOrder){
            return res.status(404).json({ message: "Ordem de serviço não encontrada." });
        }

        res.json(workOrder);
    } catch(error) {
        handleError(res, error, "Erro ao buscar ordem de serviço.");
    }
}

async function createWorkOrder(req, res){
    const errors = validateWorkOrder(req.body);

    if(errors.length > 0){
        console.warn("Dados inválidos (ordem de serviço):", errors);
        return res.status(400).json({ message: errors.join(" "), errors });
    }

    try{
        const workOrder = await workOrderService.createWorkOrder(toWorkOrder(req.body));
        console.log("Ordem de serviço aberta:", workOrder.id);
        res.status(201).json(workOrder);
    } catch(error) {
        handleError(res, error, "Erro ao abrir ordem de serviço.");
    }
}

async function updateWorkOrder(req, res){
    const errors = validateWorkOrder(req.body);

    if(errors.length > 0){
        console.warn("Dados inválidos (ordem de serviço):", errors);
        return res.status(400).json({ message: errors.join(" "), errors });
    }

    try{
        const workOrder = await workOrderService.updateWorkOrder(Number(req.params.id), toWorkOrder(req.body));
        console.log("Ordem de serviço atualizada:", workOrder.id);
        res.json(workOrder);
    } catch(error) {
        handleError(res, error, "Erro ao atualizar ordem de serviço.");
    }
}

async function updateStatus(req, res){
    const status = req.body.status;

    if(!WORK_ORDER_STATUS.includes(status)){
        console.warn("Status inválido:", status);
        return res.status(400).json({ message: "Status inválido." });
    }

    try{
        const id = Number(req.params.id);
        const workOrder = status === "concluida"
            ? await workOrderService.concludeWorkOrder(id, req.body.solution || null)
            : await workOrderService.updateStatus(id, status);

        console.log("Status da ordem", id, "alterado para", status);
        res.json(workOrder);
    } catch(error) {
        handleError(res, error, "Erro ao alterar status da ordem de serviço.");
    }
}

async function concludeWorkOrder(req, res){
    try{
        const workOrder = await workOrderService.concludeWorkOrder(Number(req.params.id), req.body.solution || null);
        console.log("Ordem de serviço concluída:", workOrder.id);
        res.json(workOrder);
    } catch(error) {
        handleError(res, error, "Erro ao concluir ordem de serviço.");
    }
}

async function deleteWorkOrder(req, res){
    try{
        await workOrderService.deleteWorkOrder(Number(req.params.id));
        console.log("Ordem de serviço excluída:", req.params.id);
        res.status(204).send();
    } catch(error) {
        handleError(res, error, "Erro ao excluir ordem de serviço.");
    }
}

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
