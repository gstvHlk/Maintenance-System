function validateCategory(data) {
    const errors = [];

    if (!data.name || data.name.trim() === "") {
        errors.push("Informe o nome da categoria.");
    }

    return errors;
}

function toCategory(data) {
    return {
        name: data.name.trim(),
        description: data.description ? data.description.trim() : null
    };
}

module.exports = {
    validateCategory,
    toCategory
};
