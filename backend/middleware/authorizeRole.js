function authorizeRole(...roles) {
    return function (req, res, next) {
        if (!req.user || !roles.includes(req.user.role)) {
            console.warn("Acesso negado para:", req.user ? req.user.email : "desconhecido", req.originalUrl);
            return res.status(403).json({
                message: "Você não tem permissão para esta ação."
            });
        }

        next();
    };
}

module.exports = authorizeRole;
