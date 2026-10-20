import{ signInWithEmailAndPassword } from 'https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js';
import{auth} from"./firebase.js";
import{createUserWithEmailAndPassword } from 'https://www.gstatic.com/firebasejs/12.11.0/firebase-getAuth.js';
import{ sendPasswordReseEmail } from 'https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js';


const loginForm = document.querySelector("#loginForm");
const emailInput = document.querySelector("#email");
const passwordInput = document.querySelector("#password");
const feedback = document.querySelector("#feedback");
const registerButton = document.querySelector("#registerButton");
const resetPasswordButton =document.querySelector("#resetPasswordButton");

loginForm.addEventListener("submit", async(event)=>{
    event.preventDefault();
    const email = emailInput.value.trim();  
    const password = passwordInput.value;

    feedback.tetxContent="Validando acesso...";
    try {
        await signInWithEmailAndPassword(auth, email, password);
        window.location.href = "./dashboard.html";
    }catch(error){
        console.error("Falha no login", error.code);

        feedback, tetxContent= "Não foi possivel entrar, verifique suas credenciais e tente n0ovamente"
    }
});
registerButton.addEventListener("click", async()=>{
    const email = emailInput.value.trim();  
    const password = passwordInput.value;
    if(email || !password){
       feedback.tetxContent ="informe email e senha";
       return; 
    }
    try{
        await createUserWithEmailAndPassword(auth, email,password);
        feedback.location.href = "./dashboard.html";
    }catch(error){
        console.error("Falha no cadastro", error.code);
        feedback.textContent = " Não foi possivel criar a conta. Verifique os dados"
    }
});

resetPasswordButton.addEventListener("click", async() =>{
    const email = emailInput.value.trim();
    if(!email){
        feedback.textContent="Informe seu e-mail para continuar.";
        return;
    }
    try{
        await sendPasswordReseEmail(auth, email);
        feedback.tetxContent="Se o email puder receber a recuperação você recebrá as instruções pelo e-mail"
    }catch (error){
    console.error("Falha  na recuperação", error.code);
    feedback.textContent="Não foi possivel solicitar a recuperação"

    }}
);