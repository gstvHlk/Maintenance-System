const dashboardService = require("../services/dashboardService");
const { handleError } = require("../middleware/errorHandler");

async function getIndicators(req, res){
    try{
        const indicators = await dashboardService.getIndicators();
        res.json(indicators);
    } catch(error) {
        handleError(res, error, "Erro ao carregar o dashboard.");
    }
}

module.exports = {
    getIndicators
};
