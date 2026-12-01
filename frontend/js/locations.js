import { protectPage, apiRequest, showMessage } from "./auth.js";

const locationsTable = document.querySelector("#locationsTable");
const btnNewLocation = document.querySelector("#btnNewLocation");
const locationForm = document.querySelector("#locationForm");
const locName = document.querySelector("#locName");
const locCep = document.querySelector("#locCep");
const locNumber = document.querySelector("#locNumber");
const locStreet = document.querySelector("#locStreet");
const locDistrict = document.querySelector("#locDistrict");
const locCity = document.querySelector("#locCity");
const locState = document.querySelector("#locState");
const locComplement = document.querySelector("#locComplement");
const cepFeedback = document.querySelector("#cepFeedback");
const modalTitle = document.querySelector("#locationModalLabel");
const modal = new bootstrap.Modal(document.querySelector("#locationModal"));

let editingId = null;

protectPage(loadLocations, { adminOnly: true });

async function loadLocations() {
    try {
        const locations = await apiRequest("/locations");
        locationsTableRender(locations);
    } catch (error) {
        console.error("Erro ao carregar locais", error);
        showMessage(error.message, "danger");
    }
}

function formatCep(cep) {
    return cep.replace(/(\d{5})(\d{3})/, "$1-$2");
}

function locationsTableRender(list) {
    locationsTable.innerHTML = "";

    if (list.length === 0) {
        locationsTable.innerHTML = `<tr><td colspan="5" class="text-center text-muted">Nenhum local cadastrado.</td></tr>`;
        return;
    }

    list.forEach(location => {
        const row = document.createElement("tr");
        const number = location.number ? `, ${location.number}` : "";

        row.innerHTML = `<td>${location.name}</td>
        <td>${formatCep(location.cep)}</td>
        <td>${location.street}${number}</td>
        <td>${location.city}/${location.state}</td>
        <td class="text-end text-nowrap">
            <button class="btn btn-sm btn-outline-primary me-1 btn-edit">Editar</button>
            <button class="btn btn-sm btn-outline-danger btn-delete">Excluir</button>
        </td>`;

        row.querySelector(".btn-edit").addEventListener("click", () => openEdit(location));
        row.querySelector(".btn-delete").addEventListener("click", () => locationDelete(location));

        locationsTable.appendChild(row);
    });
}

btnNewLocation.addEventListener("click", function () {
    editingId = null;
    locationForm.reset();
    cepFeedback.textContent = "";
    modalTitle.textContent = "Novo local";
    modal.show();
});

function openEdit(location) {
    editingId = location.id;
    locName.value = location.name;
    locCep.value = formatCep(location.cep);
    locNumber.value = location.number || "";
    locStreet.value = location.street;
    locDistrict.value = location.district || "";
    locCity.value = location.city;
    locState.value = location.state;
    locComplement.value = location.complement || "";
    cepFeedback.textContent = "";
    modalTitle.textContent = "Editar local";
    modal.show();
}

locCep.addEventListener("input", function () {
    const numbers = locCep.value.replace(/\D/g, "").slice(0, 8);
    locCep.value = numbers.length > 5 ? formatCep(numbers) : numbers;

    if (numbers.length === 8) {
        searchCep(numbers);
    }
});

async function searchCep(cep) {
    cepFeedback.className = "form-text";
    cepFeedback.textContent = "Buscando endereço...";

    try {
        const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
        const data = await response.json();

        if (data.erro) {
            console.warn("CEP não encontrado:", cep);
            cepFeedback.className = "form-text text-danger";
            cepFeedback.textContent = "CEP não encontrado.";
            return;
        }

        console.log("Endereço do ViaCEP:", data);
        locStreet.value = data.logradouro;
        locDistrict.value = data.bairro;
        locCity.value = data.localidade;
        locState.value = data.uf;
        if (data.complemento) {
            locComplement.value = data.complemento;
        }

        cepFeedback.className = "form-text text-success";
        cepFeedback.textContent = "Endereço preenchido automaticamente.";
        locNumber.focus();
    } catch (error) {
        console.error("Erro ao consultar o ViaCEP", error);
        cepFeedback.className = "form-text text-danger";
        cepFeedback.textContent = "Não foi possível consultar o CEP. Preencha manualmente.";
    }
}

locationForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const data = {
        name: locName.value,
        cep: locCep.value,
        number: locNumber.value,
        street: locStreet.value,
        district: locDistrict.value,
        city: locCity.value,
        state: locState.value,
        complement: locComplement.value
    };

    try {
        if (editingId) {
            await apiRequest(`/locations/${editingId}`, { method: "PUT", body: data });
            showMessage("Local atualizado com sucesso.");
        } else {
            await apiRequest("/locations", { method: "POST", body: data });
            showMessage("Local cadastrado com sucesso.");
        }

        modal.hide();
        await loadLocations();
    } catch (error) {
        console.error("Erro ao salvar local", error);
        showMessage(error.message, "danger");
    }
});

async function locationDelete(location) {
    if (!confirm(`Deseja excluir o local "${location.name}"?`)) {
        return;
    }

    try {
        await apiRequest(`/locations/${location.id}`, { method: "DELETE" });
        console.log("Local removido", location.id);
        showMessage("Local excluído.");
        await loadLocations();
    } catch (error) {
        console.error("Erro ao excluir local", error);
        showMessage(error.message, "danger");
    }
}
