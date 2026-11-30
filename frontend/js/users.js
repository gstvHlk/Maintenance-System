import { protectPage, apiRequest, showMessage } from "./auth.js";

const usersTable = document.querySelector("#usersTable");
const btnNewUser = document.querySelector("#btnNewUser");
const userForm = document.querySelector("#userForm");
const userName = document.querySelector("#userName");
const userEmail = document.querySelector("#userEmail");
const userRole = document.querySelector("#userRole");
const userStatus = document.querySelector("#userStatus");
const modalTitle = document.querySelector("#userModalLabel");
const modal = new bootstrap.Modal(document.querySelector("#userModal"));

let editingId = null;
let currentUserId = null;

protectPage(async (profile) => {
    currentUserId = profile.id;
    await loadUsers();
}, { adminOnly: true });

async function loadUsers() {
    try {
        const users = await apiRequest("/users");
        usersTableRender(users);
    } catch (error) {
        console.error("Erro ao carregar usuários", error);
        showMessage(error.message, "danger");
    }
}

function usersTableRender(list) {
    usersTable.innerHTML = "";

    list.forEach(user => {
        const row = document.createElement("tr");
        const roleBadge = user.role === "admin"
            ? `<span class="badge text-bg-dark">Administrador</span>`
            : `<span class="badge text-bg-info">Técnico</span>`;
        const statusBadge = user.status === "ativo"
            ? `<span class="badge text-bg-success">Ativo</span>`
            : `<span class="badge text-bg-secondary">Inativo</span>`;

        row.innerHTML = `<td>${user.name || "-"}</td>
        <td>${user.email}</td>
        <td>${roleBadge}</td>
        <td>${statusBadge}</td>
        <td class="text-end text-nowrap">
            <button class="btn btn-sm btn-outline-primary me-1 btn-edit">Editar</button>
            ${user.id === currentUserId ? "" : `<button class="btn btn-sm btn-outline-danger btn-delete">Excluir</button>`}
        </td>`;

        row.querySelector(".btn-edit").addEventListener("click", () => openEdit(user));
        if (user.id !== currentUserId) {
            row.querySelector(".btn-delete").addEventListener("click", () => userDelete(user));
        }

        usersTable.appendChild(row);
    });
}

btnNewUser.addEventListener("click", function () {
    editingId = null;
    userForm.reset();
    userEmail.disabled = false;
    modalTitle.textContent = "Novo usuário";
    modal.show();
});

function openEdit(user) {
    editingId = user.id;
    userName.value = user.name || "";
    userEmail.value = user.email;
    userEmail.disabled = true;
    userRole.value = user.role;
    userStatus.value = user.status;
    modalTitle.textContent = "Editar usuário";
    modal.show();
}

userForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const data = {
        name: userName.value,
        email: userEmail.value,
        role: userRole.value,
        status: userStatus.value
    };

    try {
        if (editingId) {
            await apiRequest(`/users/${editingId}`, { method: "PUT", body: data });
            showMessage("Usuário atualizado.");
        } else {
            await apiRequest("/users", { method: "POST", body: data });
            showMessage("Usuário cadastrado. Ele já pode criar a conta com este e-mail na tela de login.");
        }

        modal.hide();
        await loadUsers();
    } catch (error) {
        console.error("Erro ao salvar usuário", error);
        showMessage(error.message, "danger");
    }
});

async function userDelete(user) {
    if (!confirm(`Deseja excluir o usuário "${user.email}"?`)) {
        return;
    }

    try {
        await apiRequest(`/users/${user.id}`, { method: "DELETE" });
        console.log("Usuário removido", user.id);
        showMessage("Usuário excluído.");
        await loadUsers();
    } catch (error) {
        console.error("Erro ao excluir usuário", error);
        showMessage(error.message, "danger");
    }
}
