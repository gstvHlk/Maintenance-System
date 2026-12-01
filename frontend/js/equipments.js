import { protectPage, apiRequest, showMessage, isAdmin, formatDate } from "./auth.js";

const STATUS_LABELS = {
    ativo: "Ativo",
    manutencao: "Em manutenção",
    inativo: "Inativo"
};

const STATUS_BADGES = {
    ativo: "text-bg-success",
    manutencao: "text-bg-warning",
    inativo: "text-bg-secondary"
};

const equipmentsTable = document.querySelector("#equipmentsTable");
const searchInput = document.querySelector("#searchInput");
const btnNewEquipment = document.querySelector("#btnNewEquipment");
const equipmentForm = document.querySelector("#equipmentForm");
const equipmentName = document.querySelector("#equipmentName");
const equipmentPatrimony = document.querySelector("#equipmentPatrimony");
const equipmentCategory = document.querySelector("#equipmentCategory");
const equipmentLocation = document.querySelector("#equipmentLocation");
const equipmentAcquisitionDate = document.querySelector("#equipmentAcquisitionDate");
const equipmentStatus = document.querySelector("#equipmentStatus");
const equipmentPhoto = document.querySelector("#equipmentPhoto");
const photoPreview = document.querySelector("#photoPreview");
const modalTitle = document.querySelector("#equipmentModalLabel");
const modal = new bootstrap.Modal(document.querySelector("#equipmentModal"));
const historyModal = new bootstrap.Modal(document.querySelector("#historyModal"));
const historyTitle = document.querySelector("#historyModalLabel");
const historyTable = document.querySelector("#historyTable");

let equipments = [];
let editingId = null;
let searchTimer = null;

protectPage(async () => {
    await loadEquipments();

    if (isAdmin()) {
        await loadSelects();
    }
});

async function loadEquipments(search = "") {
    try {
        const query = search ? `?search=${encodeURIComponent(search)}` : "";
        equipments = await apiRequest("/equipments" + query);
        equipmentsTableRender(equipments);
    } catch (error) {
        console.error("Erro ao carregar equipamentos", error);
        showMessage(error.message, "danger");
    }
}

async function loadSelects() {
    try {
        const categories = await apiRequest("/categories");
        const locations = await apiRequest("/locations");

        equipmentCategory.innerHTML = `<option value="">Selecione</option>`;
        categories.forEach(category => {
            equipmentCategory.innerHTML += `<option value="${category.id}">${category.name}</option>`;
        });

        equipmentLocation.innerHTML = `<option value="">Selecione</option>`;
        locations.forEach(location => {
            equipmentLocation.innerHTML += `<option value="${location.id}">${location.name}</option>`;
        });

        if (categories.length === 0 || locations.length === 0) {
            console.warn("Cadastre categorias e locais antes dos equipamentos");
        }
    } catch (error) {
        console.error("Erro ao carregar categorias e locais", error);
    }
}

function equipmentsTableRender(list) {
    equipmentsTable.innerHTML = "";

    if (list.length === 0) {
        equipmentsTable.innerHTML = `<tr><td colspan="8" class="text-center text-muted">Nenhum equipamento encontrado.</td></tr>`;
        return;
    }

    list.forEach(equipment => {
        const row = document.createElement("tr");
        const photo = equipment.photoUrl
            ? `<img src="${equipment.photoUrl}" alt="Foto de ${equipment.name}" class="equipment-thumb">`
            : `<span class="text-muted small">Sem foto</span>`;

        row.innerHTML = `<td>${photo}</td>
        <td>${equipment.name}</td>
        <td>${equipment.patrimony}</td>
        <td>${equipment.category ? equipment.category.name : "-"}</td>
        <td>${equipment.location ? equipment.location.name : "-"}</td>
        <td>${formatDate(equipment.acquisitionDate)}</td>
        <td><span class="badge ${STATUS_BADGES[equipment.status]}">${STATUS_LABELS[equipment.status] || equipment.status}</span></td>
        <td class="text-end text-nowrap">
            <button class="btn btn-sm btn-outline-secondary me-1 btn-history">Histórico</button>
            <button class="btn btn-sm btn-outline-primary me-1 btn-edit admin-only">Editar</button>
            <button class="btn btn-sm btn-outline-danger btn-delete admin-only">Excluir</button>
        </td>`;

        row.querySelector(".btn-history").addEventListener("click", () => openHistory(equipment));

        if (isAdmin()) {
            row.querySelector(".btn-edit").addEventListener("click", () => openEdit(equipment));
            row.querySelector(".btn-delete").addEventListener("click", () => equipmentDelete(equipment));
        } else {
            row.querySelectorAll(".admin-only").forEach(button => button.remove());
        }

        equipmentsTable.appendChild(row);
    });
}

searchInput.addEventListener("input", function () {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => loadEquipments(searchInput.value.trim()), 400);
});

btnNewEquipment.addEventListener("click", function () {
    editingId = null;
    equipmentForm.reset();
    photoPreview.classList.add("d-none");
    modalTitle.textContent = "Novo equipamento";
    modal.show();
});

function openEdit(equipment) {
    editingId = equipment.id;
    equipmentForm.reset();
    equipmentName.value = equipment.name;
    equipmentPatrimony.value = equipment.patrimony;
    equipmentCategory.value = equipment.categoryId || "";
    equipmentLocation.value = equipment.locationId || "";
    equipmentStatus.value = equipment.status;
    equipmentAcquisitionDate.value = equipment.acquisitionDate ? equipment.acquisitionDate.slice(0, 10) : "";

    if (equipment.photoUrl) {
        photoPreview.src = equipment.photoUrl;
        photoPreview.classList.remove("d-none");
    } else {
        photoPreview.classList.add("d-none");
    }

    modalTitle.textContent = "Editar equipamento";
    modal.show();
}

equipmentPhoto.addEventListener("change", function () {
    const file = equipmentPhoto.files[0];

    if (!file) {
        return;
    }

    if (!file.type.startsWith("image/")) {
        showMessage("Selecione um arquivo de imagem.", "warning");
        equipmentPhoto.value = "";
        return;
    }

    photoPreview.src = URL.createObjectURL(file);
    photoPreview.classList.remove("d-none");
});

equipmentForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    if (equipmentName.value.trim() === "") {
        console.warn("Nome do equipamento não informado");
        showMessage("Informe o nome do equipamento.", "warning");
        return;
    }

    const formData = new FormData();
    formData.append("name", equipmentName.value);
    formData.append("patrimony", equipmentPatrimony.value);
    formData.append("categoryId", equipmentCategory.value);
    formData.append("locationId", equipmentLocation.value);
    formData.append("acquisitionDate", equipmentAcquisitionDate.value);
    formData.append("status", equipmentStatus.value);

    if (equipmentPhoto.files[0]) {
        formData.append("photo", equipmentPhoto.files[0]);
    }

    try {
        if (editingId) {
            await apiRequest(`/equipments/${editingId}`, { method: "PUT", body: formData });
            showMessage("Equipamento atualizado com sucesso.");
        } else {
            await apiRequest("/equipments", { method: "POST", body: formData });
            showMessage("Equipamento cadastrado com sucesso.");
        }

        modal.hide();
        await loadEquipments(searchInput.value.trim());
    } catch (error) {
        console.error("Erro ao salvar equipamento", error);
        showMessage(error.message, "danger");
    }
});

async function equipmentDelete(equipment) {
    if (!confirm(`Deseja excluir o equipamento "${equipment.name}"?`)) {
        return;
    }

    try {
        await apiRequest(`/equipments/${equipment.id}`, { method: "DELETE" });
        console.log("Equipamento removido", equipment.id);
        showMessage("Equipamento excluído.");
        await loadEquipments(searchInput.value.trim());
    } catch (error) {
        console.error("Erro ao excluir equipamento", error);
        showMessage(error.message, "danger");
    }
}

async function openHistory(equipment) {
    historyTitle.textContent = `Histórico - ${equipment.name} (${equipment.patrimony})`;
    historyTable.innerHTML = `<tr><td colspan="6" class="text-center text-muted">Carregando...</td></tr>`;
    historyModal.show();

    try {
        const history = await apiRequest(`/equipments/${equipment.id}/history`);
        historyTable.innerHTML = "";

        if (history.length === 0) {
            historyTable.innerHTML = `<tr><td colspan="6" class="text-center text-muted">Nenhuma manutenção registrada.</td></tr>`;
            return;
        }

        history.forEach(order => {
            historyTable.innerHTML += `<tr>
                <td>${String(order.id).padStart(3, "0")}</td>
                <td class="text-capitalize">${order.type}</td>
                <td>${order.technician.name}</td>
                <td>${order.description}</td>
                <td>${formatDate(order.openDate)}</td>
                <td>${order.status === "concluida" ? formatDate(order.closeDate) : "Em aberto"}</td>
            </tr>`;
        });
    } catch (error) {
        console.error("Erro ao carregar histórico", error);
        historyTable.innerHTML = `<tr><td colspan="6" class="text-center text-danger">${error.message}</td></tr>`;
    }
}
