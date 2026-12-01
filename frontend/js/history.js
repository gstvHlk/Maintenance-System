import { protectPage, apiRequest, showMessage, formatDate } from "./auth.js";

const historyTable = document.querySelector("#historyTable");
const historyForm = document.querySelector("#historyForm");
const histEquipment = document.querySelector("#histEquipment");
const histType = document.querySelector("#histType");
const histFrom = document.querySelector("#histFrom");
const histTo = document.querySelector("#histTo");
const historyTotal = document.querySelector("#historyTotal");

protectPage(async () => {
    await loadEquipments();
    await loadHistory();
});

async function loadEquipments() {
    try {
        const equipments = await apiRequest("/equipments");

        histEquipment.innerHTML = `<option value="">Todos</option>`;
        equipments.forEach(equipment => {
            histEquipment.innerHTML += `<option value="${equipment.id}">${equipment.name} (${equipment.patrimony})</option>`;
        });
    } catch (error) {
        console.error("Erro ao carregar equipamentos", error);
    }
}

async function loadHistory() {
    const params = new URLSearchParams();

    if (histEquipment.value) {
        params.append("equipmentId", histEquipment.value);
    }
    if (histType.value) {
        params.append("type", histType.value);
    }
    if (histFrom.value) {
        params.append("from", histFrom.value);
    }
    if (histTo.value) {
        params.append("to", histTo.value);
    }

    if (histFrom.value && histTo.value && histFrom.value > histTo.value) {
        console.warn("Período inválido");
        showMessage("A data inicial deve ser menor que a final.", "warning");
        return;
    }

    try {
        const history = await apiRequest("/workorders/history?" + params.toString());
        historyTableRender(history);
    } catch (error) {
        console.error("Erro ao carregar histórico", error);
        showMessage(error.message, "danger");
    }
}

function historyTableRender(list) {
    historyTable.innerHTML = "";
    historyTotal.textContent = `${list.length} manutenção(ões) encontrada(s)`;

    if (list.length === 0) {
        historyTable.innerHTML = `<tr><td colspan="7" class="text-center text-muted">Nenhuma manutenção concluída no período.</td></tr>`;
        return;
    }

    list.forEach(order => {
        const row = document.createElement("tr");

        row.innerHTML = `<td>${String(order.id).padStart(3, "0")}</td>
        <td>${order.equipment.name}</td>
        <td>${order.equipment.location ? order.equipment.location.name : "-"}</td>
        <td>${order.technician.name}</td>
        <td class="text-capitalize">${order.type}</td>
        <td>${order.solution || order.description}</td>
        <td>${formatDate(order.closeDate)}</td>`;

        historyTable.appendChild(row);
    });
}

historyForm.addEventListener("submit", function (event) {
    event.preventDefault();
    loadHistory();
});
