function validateTechnician(data) {
    const errors = [];
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!data.name || data.name.trim() === "") {
        errors.push("Informe o nome do técnico.");
    }
    if (!data.phone || data.phone.replace(/\D/g, "").length < 10) {
        errors.push("Informe um telefone válido com DDD.");
    }
    if (!data.email || !emailRegex.test(data.email)) {
        errors.push("Informe um e-mail válido.");
    }
    if (!data.specialty || data.specialty.trim() === "") {
        errors.push("Informe a especialidade.");
    }

    return errors;
}

function toTechnician(data) {
    return {
        name: data.name.trim(),
        phone: data.phone.trim(),
        email: data.email.trim().toLowerCase(),
        specialty: data.specialty.trim()
    };
}

module.exports = {
    validateTechnician,
    toTechnician
};
