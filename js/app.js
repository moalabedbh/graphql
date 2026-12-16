import { getToken, login, logout } from "./auth.js";
import { graphqlRequest, USER_QUERY } from "./api.js";

const loginView = document.getElementById("login-view");
const profileView = document.getElementById("profile-view");
const loginForm = document.getElementById("login-form");
const identifier = document.getElementById("identifier");
const password = document.getElementById("password");
const loginError = document.getElementById("login-error");
const logoutBtn = document.getElementById("logout-btn");
const userName = document.getElementById("user-name");
const userLogin = document.getElementById("user-login");
const auditRatio = document.getElementById("audit-ratio");

function render(){
    const hasToken = getToken() !== null;

    loginView.hidden = hasToken;
    profileView.hidden = !hasToken;

    if (hasToken) loadProfile();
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
} );

logoutBtn.addEventListener("click", () => {
    logout();
    render();
});

async function loadProfile() {
    try {
        const data = await graphqlRequest(USER_QUERY);
        const user = data.user[0];
        userName.textContent = user.login;
        userLogin.textContent = user.login;
        auditRatio.textContent = user.auditRatio.toFixed(1);
    } catch (error) {
        console.error(error);
    }
    
}

render();