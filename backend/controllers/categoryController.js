const categoryService = require("../services/categoryService");
const { validateCategory, toCategory } = require("../models/categoryModel");
const { handleError } = require("../middleware/errorHandler");

async function getAllCategories(req, res){
    try{
        const list = await categoryService.getAllCategories();
        res.json(list);
    } catch(error) {
        handleError(res, error, "Erro ao buscar categorias.");
    }
}

async function getCategoryById(req, res){
    try{
        const item = await categoryService.getCategoryById(Number(req.params.id));

        if(!item){
            return res.status(404).json({ message: "Categoria não encontrada." });
        }

        res.json(item);
    } catch(error) {
        handleError(res, error, "Erro ao buscar categoria.");
    }
}

async function createCategory(req, res){
    const errors = validateCategory(req.body);

    if(errors.length > 0){
        console.warn("Dados inválidos (categoria):", errors);
        return res.status(400).json({ message: errors.join(" "), errors });
    }

    try{
        const item = await categoryService.createCategory(toCategory(req.body));
        console.log("Categoria cadastrada:", item.id);
        res.status(201).json(item);
    } catch(error) {
        handleError(res, error, "Erro ao cadastrar categoria.");
    }
}

async function updateCategory(req, res){
    const errors = validateCategory(req.body);

    if(errors.length > 0){
        console.warn("Dados inválidos (categoria):", errors);
        return res.status(400).json({ message: errors.join(" "), errors });
    }

    try{
        const item = await categoryService.updateCategory(Number(req.params.id), toCategory(req.body));
        console.log("Categoria atualizada:", item.id);
        res.json(item);
    } catch(error) {
        handleError(res, error, "Erro ao atualizar categoria.");
    }
}

async function deleteCategory(req, res){
    try{
        await categoryService.deleteCategory(Number(req.params.id));
        console.log("Categoria excluída:", req.params.id);
        res.status(204).send();
    } catch(error) {
        handleError(res, error, "Erro ao excluir categoria.");
    }
}

module.exports = {
    getAllCategories,
    getCategoryById,
    createCategory,
    updateCategory,
    deleteCategory
};
