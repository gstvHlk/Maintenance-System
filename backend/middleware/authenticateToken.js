const { firebaseAdminAuth } = require("../config/firebaseAdmin");
const userService = require("../services/userService");

async function authenticateToken(req, res, next) {
    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith("Bearer ")) {
        console.warn("Requisição sem token:", req.method, req.originalUrl);
        return res.status(401).json({
            message: "Autenticação necessária."
        });
    }

    const idToken = authorization.slice("Bearer ".length);

    try {
        const decodedToken = await firebaseAdminAuth.verifyIdToken(idToken);
        const user = await userService.findOrCreateUser(decodedToken.uid, decodedToken.email);

        if (user.status !== "ativo") {
            console.warn("Usuário inativo tentou acessar:", user.email);
            return res.status(403).json({
                message: "Usuário inativo. Procure o administrador."
            });
        }

        req.user = {
            id: user.id,
            uid: decodedToken.uid,
            email: decodedToken.email,
            role: user.role
        };

        next();
    } catch (error) {
        console.error("Falha na validação do token:", error.code || error.message);
        return res.status(401).json({
            message: "Sessão inválida ou expirada."
        });
    }
}

module.exports = authenticateToken;
