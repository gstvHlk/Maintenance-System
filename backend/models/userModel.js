const USER_ROLES = ["admin", "tecnico"];
const USER_STATUS = ["ativo", "inativo"];

function validateUser(data) {
    const errors = [];
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!data.name || data.name.trim() === "") {
        errors.push("Informe o nome do usuário.");
    }
    if (!data.email || !emailRegex.test(data.email)) {
        errors.push("Informe um e-mail válido.");
    }
    if (!USER_ROLES.includes(data.role)) {
        errors.push("Perfil inválido.");
    }
    if (!USER_STATUS.includes(data.status)) {
        errors.push("Status inválido.");
    }

    return errors;
}

function toUser(data) {
    return {
        name: data.name.trim(),
        email: data.email.trim().toLowerCase(),
        role: data.role,
        status: data.status
    };
}

module.exports = {
    validateUser,
    toUser
};
