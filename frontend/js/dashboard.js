import { protectPage, apiRequest } from "./auth.js";

console.log("Carregou o Dashboard =) !!!");

const STATUS_LABELS = {
    ativo: "Ativo",
    manutencao: "Em manutenção",
    inativo: "Inativo"
};

const activeTotal = document.querySelector("#activesTotal");
const preventiveTotal = document.querySelector("#preventiveTotal");
const maintenanceEquipmentsTotal = document.querySelector("#maintenanceEquipmentsTotal");
const openWorkOrdersTotal = document.querySelector("#openWorkOrdersTotal");
const equipmentsTable = document.querySelector("#equipmentsTable");
const searchForm = document.querySelector("#searchForm");
const searchInput = document.querySelector("#searchInput");

let equipments = [];

protectPage(async () => {
    await dashboardLoad();
    await loadEquipments();
});

async function dashboardLoad() {
    try {
        const data = await apiRequest("/dashboard");
        console.log("Dados recebidos: ", data);

        activeTotal.textContent = data.activeEquips;
        maintenanceEquipmentsTotal.textContent = data.inMaintenance;
        preventiveTotal.textContent = data.preventiveMaintenance;
        openWorkOrdersTotal.textContent = data.openWorkOrders;
    } catch (error) {
        console.error("Erro ao carregar o dashboard: ", error);
    }
}

async function loadEquipments() {
    try {
        equipments = await apiRequest("/equipments");
        console.table(equipments);
        equipmentsTableRender(equipments);
    } catch (error) {
        console.error("Erro ao carregar equipamentos", error);
    }
}

function equipmentsTableRender(list) {
    equipmentsTable.innerHTML = "";

    if (list.length === 0) {
        equipmentsTable.innerHTML = `<tr><td colspan="4" class="text-center text-muted">Nenhum equipamento encontrado.</td></tr>`;
        return;
    }

    list.forEach(equipment => {
        const row = document.createElement("tr");

        row.innerHTML = `<td>${equipment.name}</td>
        <td>${equipment.patrimony}</td>
        <td>${equipment.location ? equipment.location.name : "-"}</td>
        <td>${STATUS_LABELS[equipment.status] || equipment.status}</td>`;

        equipmentsTable.appendChild(row);
    });
}

searchInput.addEventListener("input", function () {
    const term = searchInput.value.toLowerCase();

    const result = equipments.filter(equipment =>
        equipment.name.toLowerCase().includes(term) ||
        equipment.patrimony.toLowerCase().includes(term));

    equipmentsTableRender(result);
});

searchForm.addEventListener("submit", function (event) {
    event.preventDefault();
});
