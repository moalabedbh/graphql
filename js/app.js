import { getToken, login, logout } from "./auth.js";
import { graphqlRequest, USER_QUERY, XP_QUERY, RESULT_QUERY } from "./api.js";
import { EVENT_PATH } from "./url.js";
import { drawXpOverTime, drawXpByProject } from "./graphs.js";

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
const totalXp = document.getElementById("total-xp");
const xpTimeGraph = document.getElementById("xp-time-graph");
const xpProjectGraph = document.getElementById("xp-project-graph");
const latestResult = document.getElementById("latest-results");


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
    userName.textContent = "Loading...";
    userLogin.textContent = "Loading...";
    auditRatio.textContent = "Loading...";
    totalXp.textContent = "Loading...";
    //Old data stays visible 
    xpTimeGraph.replaceChildren();
    xpProjectGraph.replaceChildren();
    latestResult.replaceChildren();

    try {
        const data = await graphqlRequest(USER_QUERY);
        const user = data.user[0];
        userName.textContent = user.login;
        userLogin.textContent = user.login;
        auditRatio.textContent = user.auditRatio.toFixed(1);
        const xp = await graphqlRequest(XP_QUERY);
        const moduleXp = xp.transaction.filter((row) =>
            row.path.startsWith(`${EVENT_PATH}/`) &&
            !row.path.startsWith(`${EVENT_PATH}/piscine-js/`) &&
            !row.path.startsWith(`${EVENT_PATH}/prompt-piscine/`)
        );
        const total = moduleXp.reduce((sum,row) => sum+row.amount,0);
        totalXp.textContent = `${Math.round(total/1000)} kB`;

        drawXpOverTime(xpTimeGraph,moduleXp);
        drawXpByProject(xpProjectGraph,moduleXp);

        const results = await graphqlRequest(RESULT_QUERY);
        const items = results.result.map((row) => {
            const item = document.createElement("li");
            const status = row.grade >= 1 ? "PASS" : "FAIL";
            item.textContent = `${row.object.name}: ${status}`;
            return item;
        })
        latestResult.replaceChildren(...items);

    } catch (error) {
        if (error.code === "invalid-jwt"){
            logout();
            render();
            loginError.textContent = "Your session has expired. Please sign in again.";
            return;
        }
        userName.textContent = "Unavailable";
        userLogin.textContent = "Unavailable";
        auditRatio.textContent = "Unavailable";
        totalXp.textContent = "Unavailable";

        console.error(error);
    }
    
}

render();