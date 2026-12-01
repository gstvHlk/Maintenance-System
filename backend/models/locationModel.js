const STATES = ["AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG", "PA",
    "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO"];

function validateLocation(data) {
    const errors = [];
    const cep = data.cep ? String(data.cep).replace(/\D/g, "") : "";

    if (!data.name || data.name.trim() === "") {
        errors.push("Informe o nome do local.");
    }
    if (cep.length !== 8) {
        errors.push("Informe um CEP válido com 8 números.");
    }
    if (!data.street || data.street.trim() === "") {
        errors.push("Informe o logradouro.");
    }
    if (!data.city || data.city.trim() === "") {
        errors.push("Informe a cidade.");
    }
    if (!STATES.includes(data.state)) {
        errors.push("Informe uma UF válida.");
    }

    return errors;
}

function toLocation(data) {
    return {
        name: data.name.trim(),
        cep: String(data.cep).replace(/\D/g, ""),
        street: data.street.trim(),
        number: data.number || null,
        district: data.district || null,
        city: data.city.trim(),
        state: data.state,
        complement: data.complement || null
    };
}

module.exports = {
    validateLocation,
    toLocation
};
