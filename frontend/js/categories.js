import { protectPage, apiRequest, showMessage } from "./auth.js";

const categoriesTable = document.querySelector("#categoriesTable");
const btnNewCategory = document.querySelector("#btnNewCategory");
const categoryForm = document.querySelector("#categoryForm");
const categoryName = document.querySelector("#categoryName");
const categoryDescription = document.querySelector("#categoryDescription");
const modalTitle = document.querySelector("#categoryModalLabel");
const modal = new bootstrap.Modal(document.querySelector("#categoryModal"));

let editingId = null;

protectPage(loadCategories, { adminOnly: true });

async function loadCategories() {
    try {
        const categories = await apiRequest("/categories");
        categoriesTableRender(categories);
    } catch (error) {
        console.error("Erro ao carregar categorias", error);
        showMessage(error.message, "danger");
    }
}

function categoriesTableRender(list) {
    categoriesTable.innerHTML = "";

    if (list.length === 0) {
        categoriesTable.innerHTML = `<tr><td colspan="3" class="text-center text-muted">Nenhuma categoria cadastrada.</td></tr>`;
        return;
    }

    list.forEach(category => {
        const row = document.createElement("tr");

        row.innerHTML = `<td>${category.name}</td>
        <td>${category.description || "-"}</td>
        <td class="text-end">
            <button class="btn btn-sm btn-outline-primary me-1 btn-edit">Editar</button>
            <button class="btn btn-sm btn-outline-danger btn-delete">Excluir</button>
        </td>`;

        row.querySelector(".btn-edit").addEventListener("click", () => openEdit(category));
        row.querySelector(".btn-delete").addEventListener("click", () => categoryDelete(category));

        categoriesTable.appendChild(row);
    });
}

btnNewCategory.addEventListener("click", function () {
    editingId = null;
    categoryForm.reset();
    modalTitle.textContent = "Nova categoria";
    modal.show();
});

function openEdit(category) {
    editingId = category.id;
    categoryName.value = category.name;
    categoryDescription.value = category.description || "";
    modalTitle.textContent = "Editar categoria";
    modal.show();
}

categoryForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    if (categoryName.value.trim() === "") {
        console.warn("Nome da categoria não informado");
        showMessage("Informe o nome da categoria.", "warning");
        return;
    }

    const data = {
        name: categoryName.value,
        description: categoryDescription.value
    };

    try {
        if (editingId) {
            await apiRequest(`/categories/${editingId}`, { method: "PUT", body: data });
            showMessage("Categoria atualizada com sucesso.");
        } else {
            await apiRequest("/categories", { method: "POST", body: data });
            showMessage("Categoria cadastrada com sucesso.");
        }

        modal.hide();
        await loadCategories();
    } catch (error) {
        console.error("Erro ao salvar categoria", error);
        showMessage(error.message, "danger");
    }
});

async function categoryDelete(category) {
    if (!confirm(`Deseja excluir a categoria "${category.name}"?`)) {
        return;
    }

    try {
        await apiRequest(`/categories/${category.id}`, { method: "DELETE" });
        console.log("Categoria removida", category.id);
        showMessage("Categoria excluída.");
        await loadCategories();
    } catch (error) {
        console.error("Erro ao excluir categoria", error);
        showMessage(error.message, "danger");
    }
}
