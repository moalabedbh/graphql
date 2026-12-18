import { getToken, login, logout, getUserId } from "./auth.js";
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
const bootLogEl = document.getElementById("boot-log");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));


// padEnd fills with dots, so every value starts in the same column
async function typeLine(label, value) {
    const text = `> ${label} `.padEnd(24, ".") + ` ${value}\n`;

    if (reduceMotion) {
        bootLogEl.textContent += text; // no animation: show the line at once
        return;
    }
    for (const ch of text) {
        bootLogEl.textContent += ch;
        await sleep(18);
    }
    await sleep(200);
}

// Each line is printed only after its step really happened
async function bootLog(profileReady) {
    bootLogEl.textContent = "";
    bootLogEl.classList.remove("fade");
    bootLogEl.hidden = false;

    await typeLine("SIGN-IN", "OK");
    await typeLine("JWT USER ID", getUserId() ?? "UNKNOWN");
    await typeLine("PROFILE", "LOADING");

    const ok = await profileReady; // waits for the real GraphQL data
    await typeLine("PROFILE", ok ? "READY" : "FAILED");

    if (!reduceMotion) {
        await sleep(600);
        bootLogEl.classList.add("fade");
        await sleep(500); // let the fade finish before hiding
    }
    bootLogEl.hidden = true;
}


function render(){
    const hasToken = getToken() !== null;

    loginView.hidden = hasToken;
    profileView.hidden = !hasToken;

    if (hasToken) return loadProfile();
}

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    loginError.textContent = "";
    
    try {
    await login(identifier.value, password.value);
    loginForm.reset();
    const profileReady = render(); // starts loading now, while the log types
    await bootLog(profileReady);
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
        return true;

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
        return false;
    }
    
}

render();