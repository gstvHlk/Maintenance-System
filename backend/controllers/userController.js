const userService = require("../services/userService");
const { validateUser, toUser } = require("../models/userModel");
const { handleError } = require("../middleware/errorHandler");

function getMe(req, res){
    res.json(req.user);
}

async function getAllUsers(req, res){
    try{
        const users = await userService.getAllUsers();
        res.json(users);
    } catch(error) {
        handleError(res, error, "Erro ao buscar usuários.");
    }
}

async function createUser(req, res){
    const errors = validateUser(req.body);

    if(errors.length > 0){
        console.warn("Dados inválidos (usuário):", errors);
        return res.status(400).json({ message: errors.join(" "), errors });
    }

    try{
        const user = await userService.createUser(toUser(req.body));
        console.log("Usuário cadastrado:", user.email);
        res.status(201).json(user);
    } catch(error) {
        handleError(res, error, "Erro ao cadastrar usuário.");
    }
}

async function updateUser(req, res){
    const errors = validateUser(req.body);

    if(errors.length > 0){
        console.warn("Dados inválidos (usuário):", errors);
        return res.status(400).json({ message: errors.join(" "), errors });
    }

    try{
        const user = await userService.updateUser(Number(req.params.id), toUser(req.body));
        console.log("Usuário atualizado:", user.email);
        res.json(user);
    } catch(error) {
        handleError(res, error, "Erro ao atualizar usuário.");
    }
}

async function deleteUser(req, res){
    const id = Number(req.params.id);

    if(id === req.user.id){
        console.warn("Usuário tentou excluir a própria conta:", req.user.email);
        return res.status(400).json({ message: "Você não pode excluir o seu próprio usuário." });
    }

    try{
        await userService.deleteUser(id);
        console.log("Usuário excluído:", id);
        res.status(204).send();
    } catch(error) {
        handleError(res, error, "Erro ao excluir usuário.");
    }
}

module.exports = {
    getMe,
    getAllUsers,
    createUser,
    updateUser,
    deleteUser
};
