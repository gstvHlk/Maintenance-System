function handleError(res, error, message) {
    console.error(message, error);

    if (error.code === "P2002") {
        return res.status(409).json({
            message: "Já existe um registro com esses dados."
        });
    }

    if (error.code === "P2025") {
        return res.status(404).json({
            message: "Registro não encontrado."
        });
    }

    if (error.code === "P2003") {
        return res.status(400).json({
            message: "Este registro está vinculado a outros dados e não pode ser alterado ou excluído."
        });
    }

    return res.status(500).json({ message });
}

function notFound(req, res) {
    console.warn("Rota não encontrada:", req.method, req.originalUrl);
    res.status(404).json({
        message: "Rota não encontrada!"
    });
}

function generalError(error, req, res, next) {
    console.error("Erro não tratado:", error.message);
    res.status(400).json({
        message: error.message || "Erro ao processar a requisição."
    });
}

module.exports = {
    handleError,
    notFound,
    generalError
};
