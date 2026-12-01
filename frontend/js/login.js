import { signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js';
import { auth } from "./firebase.js";

const DASHBOARD_PAGE = "./pages/dashboard/dashboard.html";

const loginForm = document.querySelector("#loginForm");
const emailInput = document.querySelector("#email");
const passwordInput = document.querySelector("#password");
const feedback = document.querySelector("#feedback");
const registerButton = document.querySelector("#registerButton");
const resetPasswordButton = document.querySelector("#resetPasswordButton");

onAuthStateChanged(auth, (user) => {
    if (user) {
        window.location.href = DASHBOARD_PAGE;
    }
});

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const email = emailInput.value.trim();
    const password = passwordInput.value;

    feedback.className = "text-secondary mt-3";
    feedback.textContent = "Validando acesso...";

    try {
        await signInWithEmailAndPassword(auth, email, password);
        window.location.href = DASHBOARD_PAGE;
    } catch (error) {
        console.error("Falha no login", error.code);
        feedback.className = "text-danger mt-3";
        feedback.textContent = "Não foi possível entrar, verifique suas credenciais e tente novamente.";
    }
});

registerButton.addEventListener("click", async () => {
    const email = emailInput.value.trim();
    const password = passwordInput.value;

    if (!email || !password) {
        feedback.className = "text-danger mt-3";
        feedback.textContent = "Informe e-mail e senha.";
        return;
    }

    if (password.length < 6) {
        feedback.className = "text-danger mt-3";
        feedback.textContent = "A senha deve ter pelo menos 6 caracteres.";
        return;
    }

    try {
        await createUserWithEmailAndPassword(auth, email, password);
        window.location.href = DASHBOARD_PAGE;
    } catch (error) {
        console.error("Falha no cadastro", error.code);
        feedback.className = "text-danger mt-3";
        feedback.textContent = "Não foi possível criar a conta. Verifique os dados.";
    }
});

resetPasswordButton.addEventListener("click", async () => {
    const email = emailInput.value.trim();

    if (!email) {
        feedback.className = "text-danger mt-3";
        feedback.textContent = "Informe seu e-mail para continuar.";
        return;
    }

    try {
        await sendPasswordResetEmail(auth, email);
        feedback.className = "text-success mt-3";
        feedback.textContent = "Se o e-mail estiver cadastrado, você receberá as instruções de recuperação.";
    } catch (error) {
        console.error("Falha na recuperação", error.code);
        feedback.className = "text-danger mt-3";
        feedback.textContent = "Não foi possível solicitar a recuperação.";
    }
});
