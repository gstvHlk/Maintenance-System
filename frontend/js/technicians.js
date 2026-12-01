import { protectPage, apiRequest, showMessage } from "./auth.js";

const techniciansTable = document.querySelector("#techniciansTable");
const btnNewTechnician = document.querySelector("#btnNewTechnician");
const technicianForm = document.querySelector("#technicianForm");
const technicianName = document.querySelector("#technicianName");
const technicianPhone = document.querySelector("#technicianPhone");
const technicianEmail = document.querySelector("#technicianEmail");
const technicianSpecialty = document.querySelector("#technicianSpecialty");
const modalTitle = document.querySelector("#technicianModalLabel");
const modal = new bootstrap.Modal(document.querySelector("#technicianModal"));

let editingId = null;

protectPage(loadTechnicians, { adminOnly: true });

async function loadTechnicians() {
    try {
        const technicians = await apiRequest("/technicians");
        techniciansTableRender(technicians);
    } catch (error) {
        console.error("Erro ao carregar técnicos", error);
        showMessage(error.message, "danger");
    }
}

function techniciansTableRender(list) {
    techniciansTable.innerHTML = "";

    if (list.length === 0) {
        techniciansTable.innerHTML = `<tr><td colspan="5" class="text-center text-muted">Nenhum técnico cadastrado.</td></tr>`;
        return;
    }

    list.forEach(technician => {
        const row = document.createElement("tr");

        row.innerHTML = `<td>${technician.name}</td>
        <td>${technician.specialty}</td>
        <td>${technician.phone}</td>
        <td>${technician.email}</td>
        <td class="text-end">
            <button class="btn btn-sm btn-outline-primary me-1 btn-edit">Editar</button>
            <button class="btn btn-sm btn-outline-danger btn-delete">Excluir</button>
        </td>`;

        row.querySelector(".btn-edit").addEventListener("click", () => openEdit(technician));
        row.querySelector(".btn-delete").addEventListener("click", () => technicianDelete(technician));

        techniciansTable.appendChild(row);
    });
}

btnNewTechnician.addEventListener("click", function () {
    editingId = null;
    technicianForm.reset();
    modalTitle.textContent = "Novo técnico";
    modal.show();
});

function openEdit(technician) {
    editingId = technician.id;
    technicianName.value = technician.name;
    technicianPhone.value = technician.phone;
    technicianEmail.value = technician.email;
    technicianSpecialty.value = technician.specialty;
    modalTitle.textContent = "Editar técnico";
    modal.show();
}

technicianPhone.addEventListener("input", function () {
    let numbers = technicianPhone.value.replace(/\D/g, "").slice(0, 11);

    if (numbers.length > 10) {
        technicianPhone.value = numbers.replace(/(\d{2})(\d{5})(\d{0,4})/, "($1) $2-$3");
    } else if (numbers.length > 6) {
        technicianPhone.value = numbers.replace(/(\d{2})(\d{4})(\d{0,4})/, "($1) $2-$3");
    } else if (numbers.length > 2) {
        technicianPhone.value = numbers.replace(/(\d{2})(\d{0,5})/, "($1) $2");
    }
});

technicianForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const data = {
        name: technicianName.value,
        phone: technicianPhone.value,
        email: technicianEmail.value,
        specialty: technicianSpecialty.value
    };

    try {
        if (editingId) {
            await apiRequest(`/technicians/${editingId}`, { method: "PUT", body: data });
            showMessage("Técnico atualizado com sucesso.");
        } else {
            await apiRequest("/technicians", { method: "POST", body: data });
            showMessage("Técnico cadastrado com sucesso.");
        }

        modal.hide();
        await loadTechnicians();
    } catch (error) {
        console.error("Erro ao salvar técnico", error);
        showMessage(error.message, "danger");
    }
});

async function technicianDelete(technician) {
    if (!confirm(`Deseja excluir o técnico "${technician.name}"?`)) {
        return;
    }

    try {
        await apiRequest(`/technicians/${technician.id}`, { method: "DELETE" });
        console.log("Técnico removido", technician.id);
        showMessage("Técnico excluído.");
        await loadTechnicians();
    } catch (error) {
        console.error("Erro ao excluir técnico", error);
        showMessage(error.message, "danger");
    }
}
