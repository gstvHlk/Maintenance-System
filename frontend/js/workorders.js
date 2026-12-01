import { protectPage, apiRequest, showMessage, isAdmin, formatDate } from "./auth.js";

const PRIORITY_BADGES = {
    baixa: ["text-bg-secondary", "Baixa"],
    media: ["text-bg-info", "Média"],
    alta: ["text-bg-danger", "Alta"]
};

const STATUS_BADGES = {
    aberta: ["text-bg-primary", "Aberta"],
    andamento: ["text-bg-warning", "Em andamento"],
    concluida: ["text-bg-success", "Concluída"]
};

const workOrdersTable = document.querySelector("#workOrdersTable");
const statusFilter = document.querySelector("#statusFilter");
const btnNewWorkOrder = document.querySelector("#btnNewWorkOrder");
const workOrderForm = document.querySelector("#workOrderForm");
const woEquipment = document.querySelector("#woEquipment");
const woTechnician = document.querySelector("#woTechnician");
const woType = document.querySelector("#woType");
const woPriority = document.querySelector("#woPriority");
const woOpenDate = document.querySelector("#woOpenDate");
const woDescription = document.querySelector("#woDescription");
const modalTitle = document.querySelector("#workOrderModalLabel");
const modal = new bootstrap.Modal(document.querySelector("#workOrderModal"));
const concludeForm = document.querySelector("#concludeForm");
const concludeTitle = document.querySelector("#concludeModalLabel");
const woSolution = document.querySelector("#woSolution");
const concludeModal = new bootstrap.Modal(document.querySelector("#concludeModal"));

let editingId = null;
let concludingId = null;

protectPage(async () => {
    await loadWorkOrders();

    if (isAdmin()) {
        await loadSelects();
    }
});

async function loadWorkOrders() {
    try {
        const query = statusFilter.value ? `?status=${statusFilter.value}` : "";
        const workOrders = await apiRequest("/workorders" + query);
        workOrdersTableRender(workOrders);
    } catch (error) {
        console.error("Erro ao carregar ordens de serviço", error);
        showMessage(error.message, "danger");
    }
}

async function loadSelects() {
    try {
        const equipments = await apiRequest("/equipments");
        const technicians = await apiRequest("/technicians");

        woEquipment.innerHTML = `<option value="">Selecione</option>`;
        equipments.forEach(equipment => {
            woEquipment.innerHTML += `<option value="${equipment.id}">${equipment.name} (${equipment.patrimony})</option>`;
        });

        woTechnician.innerHTML = `<option value="">Selecione</option>`;
        technicians.forEach(technician => {
            woTechnician.innerHTML += `<option value="${technician.id}">${technician.name} - ${technician.specialty}</option>`;
        });
    } catch (error) {
        console.error("Erro ao carregar equipamentos e técnicos", error);
    }
}

function badge(map, value) {
    const item = map[value] || ["text-bg-light", value];
    return `<span class="badge ${item[0]}">${item[1]}</span>`;
}

function workOrdersTableRender(list) {
    workOrdersTable.innerHTML = "";

    if (list.length === 0) {
        workOrdersTable.innerHTML = `<tr><td colspan="8" class="text-center text-muted">Nenhuma ordem de serviço encontrada.</td></tr>`;
        return;
    }

    list.forEach(order => {
        const row = document.createElement("tr");
        const finished = order.status === "concluida";

        row.innerHTML = `<td>${String(order.id).padStart(3, "0")}</td>
        <td>${order.equipment.name}</td>
        <td>${order.technician.name}</td>
        <td class="text-capitalize">${order.type}</td>
        <td>${badge(PRIORITY_BADGES, order.priority)}</td>
        <td>${badge(STATUS_BADGES, order.status)}</td>
        <td>${formatDate(order.openDate)}</td>
        <td class="text-end text-nowrap"></td>`;

        const actions = row.querySelector("td:last-child");
        const nextStatus = order.status === "aberta" ? "andamento" : "aberta";
        const statusLabel = order.status === "aberta" ? "Iniciar" : "Reabrir";

        if (finished) {
            actions.innerHTML = `<span class="text-muted small me-2">Concluída em ${formatDate(order.closeDate)}</span>`;
        } else {
            actions.innerHTML = `<button class="btn btn-sm btn-outline-warning me-1 btn-status">${statusLabel}</button>
            <button class="btn btn-sm btn-outline-success me-1 btn-conclude">Concluir</button>`;
        }

        if (isAdmin()) {
            if (!finished) {
                actions.innerHTML += `<button class="btn btn-sm btn-outline-primary me-1 btn-edit">Editar</button>`;
            }
            actions.innerHTML += `<button class="btn btn-sm btn-outline-danger btn-delete">Excluir</button>`;
        }

        if (!finished) {
            row.querySelector(".btn-status").addEventListener("click", () => changeStatus(order, nextStatus));
            row.querySelector(".btn-conclude").addEventListener("click", () => openConclude(order));
        }

        if (isAdmin()) {
            if (!finished) {
                row.querySelector(".btn-edit").addEventListener("click", () => openEdit(order));
            }
            row.querySelector(".btn-delete").addEventListener("click", () => workOrderDelete(order));
        }

        workOrdersTable.appendChild(row);
    });
}

statusFilter.addEventListener("change", loadWorkOrders);

btnNewWorkOrder.addEventListener("click", function () {
    editingId = null;
    workOrderForm.reset();
    woOpenDate.value = new Date().toISOString().slice(0, 10);
    modalTitle.textContent = "Nova ordem de serviço";
    modal.show();
});

function openEdit(order) {
    editingId = order.id;
    woEquipment.value = order.equipmentId;
    woTechnician.value = order.technicianId;
    woType.value = order.type;
    woPriority.value = order.priority;
    woOpenDate.value = order.openDate.slice(0, 10);
    woDescription.value = order.description;
    modalTitle.textContent = `Editar ordem ${String(order.id).padStart(3, "0")}`;
    modal.show();
}

workOrderForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const data = {
        equipmentId: woEquipment.value,
        technicianId: woTechnician.value,
        type: woType.value,
        priority: woPriority.value,
        openDate: woOpenDate.value,
        description: woDescription.value
    };

    try {
        if (editingId) {
            await apiRequest(`/workorders/${editingId}`, { method: "PUT", body: data });
            showMessage("Ordem de serviço atualizada.");
        } else {
            await apiRequest("/workorders", { method: "POST", body: data });
            showMessage("Ordem de serviço aberta com sucesso.");
        }

        modal.hide();
        await loadWorkOrders();
    } catch (error) {
        console.error("Erro ao salvar ordem de serviço", error);
        showMessage(error.message, "danger");
    }
});

async function changeStatus(order, status) {
    try {
        await apiRequest(`/workorders/${order.id}/status`, { method: "PATCH", body: { status } });
        console.log("Status alterado:", order.id, status);
        showMessage("Status atualizado.");
        await loadWorkOrders();
    } catch (error) {
        console.error("Erro ao alterar status", error);
        showMessage(error.message, "danger");
    }
}

function openConclude(order) {
    concludingId = order.id;
    concludeForm.reset();
    concludeTitle.textContent = `Concluir ordem ${String(order.id).padStart(3, "0")} - ${order.equipment.name}`;
    concludeModal.show();
}

concludeForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    try {
        await apiRequest(`/workorders/${concludingId}/conclude`, { method: "PATCH", body: { solution: woSolution.value } });
        console.log("Ordem concluída:", concludingId);
        showMessage("Manutenção concluída e registrada no histórico.");
        concludeModal.hide();
        await loadWorkOrders();
    } catch (error) {
        console.error("Erro ao concluir ordem", error);
        showMessage(error.message, "danger");
    }
});

async function workOrderDelete(order) {
    if (!confirm(`Deseja excluir a ordem ${String(order.id).padStart(3, "0")}?`)) {
        return;
    }

    try {
        await apiRequest(`/workorders/${order.id}`, { method: "DELETE" });
        console.log("Ordem removida", order.id);
        showMessage("Ordem de serviço excluída.");
        await loadWorkOrders();
    } catch (error) {
        console.error("Erro ao excluir ordem", error);
        showMessage(error.message, "danger");
    }
}
