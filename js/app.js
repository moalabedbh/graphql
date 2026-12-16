import { getToken, login, logout } from "./auth.js";

const loginView = document.getElementById("login-view");
const profileView = document.getElementById("profile-view");
const loginForm = document.getElementById("login-form");
const identifier = document.getElementById("identifier");
const password = document.getElementById("password");
const loginError = document.getElementById("login-error");
const logoutBtn = document.getElementById("logout-btn")

function render(){
    const hasToken = getToken() !== null;

    loginView.hidden = hasToken;
    profileView.hidden = !hasToken;
}

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    loginError.textContent = "";
    
    try {
        await login(identifier.value,password.value);
        render();
        loginForm.reset();
    } catch (error) {
        loginError.textContent = error.message;
    }
} )

logoutBtn.addEventListener("click", () => {
    logout();
    render();
})

render();