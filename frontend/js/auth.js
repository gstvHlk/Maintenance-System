import { onAuthStateChanged, signOut } from 'https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js';
import { auth } from "./firebase.js";
import { API_URL } from "./config.js";

const LOGIN_PAGE = "../../login.html";

let currentProfile = null;

export async function apiRequest(path, options = {}) {
    const user = auth.currentUser;

    if (!user) {
        window.location.href = LOGIN_PAGE;
        return;
    }

    const idToken = await user.getIdToken();
    const headers = { Authorization: `Bearer ${idToken}` };

    if (options.body && !(options.body instanceof FormData)) {
        headers["Content-Type"] = "application/json";
        options.body = JSON.stringify(options.body);
    }

    const response = await fetch(API_URL + path, {
        ...options,
        headers
    });

    if (response.status === 204) {
        return null;
    }

    let data;
    try {
        data = await response.json();
    } catch (error) {
        console.error("Resposta inválida da API:", response.status, API_URL + path);
        throw new Error("Não foi possível conectar à API. Verifique se o servidor está no ar.");
    }

    if (!response.ok) {
        console.warn("Erro da API:", response.status, data.message);
        throw new Error(data.message || "Falha na comunicação com o servidor.");
    }

    return data;
}

export function isAdmin() {
    return currentProfile && currentProfile.role === "admin";
}

export function protectPage(onReady, options = {}) {
    onAuthStateChanged(auth, async (user) => {
        if (!user) {
            console.warn("Usuário não autenticado, redirecionando para o login");
            window.location.href = LOGIN_PAGE;
            return;
        }

        try {
            currentProfile = await apiRequest("/users/me");
        } catch (error) {
            console.error("Falha ao carregar o perfil:", error.message);
            alert(error.message);
            await signOut(auth);
            window.location.href = LOGIN_PAGE;
            return;
        }

        if (options.adminOnly && !isAdmin()) {
            alert("Você não tem permissão para acessar esta página.");
            window.location.href = "../dashboard/dashboard.html";
            return;
        }

        const userInfo = document.querySelector("#userInfo");
        if (userInfo) {
            const roleName = isAdmin() ? "Administrador" : "Técnico";
            userInfo.textContent = `${user.email} (${roleName})`;
        }

        if (!isAdmin()) {
            document.querySelectorAll(".admin-only").forEach(element => element.classList.add("d-none"));
        }

        console.log("Usuário autenticado:", user.email, currentProfile.role);
        onReady(currentProfile);
    });

    const logoutButton = document.querySelector("#logoutButton");
    if (logoutButton) {
        logoutButton.addEventListener("click", async () => {
            try {
                await signOut(auth);
                window.location.href = LOGIN_PAGE;
            } catch (error) {
                console.error("Falha ao sair:", error.code);
                alert("Não foi possível encerrar a sessão. Tente novamente.");
            }
        });
    }
}

export function showMessage(text, type = "success") {
    const box = document.querySelector("#messageBox");

    if (!box) {
        alert(text);
        return;
    }

    box.className = `alert alert-${type}`;
    box.textContent = text;

    setTimeout(() => {
        box.className = "alert d-none";
    }, 4000);
}

export function formatDate(value) {
    if (!value) {
        return "-";
    }
    return new Date(value).toLocaleDateString("pt-BR", { timeZone: "UTC" });
}
