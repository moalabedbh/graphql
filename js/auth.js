import { SIGNIN_URL } from "./url.js";

const TOKEN_KEY = "jwt";

export function getToken() {
    return localStorage.getItem(TOKEN_KEY);
}

export function logout() {
    localStorage.removeItem(TOKEN_KEY);
}

export async function login(identifier, password) {
    // btoa only accepts Latin-1 characters, so we convert to UTF-8 bytes first
    const bytes = new TextEncoder().encode(`${identifier}:${password}`);
    const credentials = btoa(String.fromCharCode(...bytes));

    let res;
    try {
        res = await fetch(SIGNIN_URL, {
            method: "POST",
            headers: { Authorization: `Basic ${credentials}` },
        });
    } catch {
        throw new Error("Network error. Check your connection and try again.");
    }

  
    if (res.status === 401 || res.status === 403) {
        throw new Error("Wrong username/email or password.");
    }
    if (!res.ok) {
        throw new Error(`Sign-in failed (HTTP ${res.status}). Try again later.`);
    }

    const token = await res.json();
    localStorage.setItem(TOKEN_KEY, token);
}

// Reads the user ID from the JWT payload: the spec asks us to inspect the token.
export function getUserId() {
    const token = getToken();
    if (!token) return null;

    try {
        // The payload is base64url: convert it to normal base64 for atob
        const part = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
        const payload = JSON.parse(atob(part));
        return payload.sub ?? payload["https://hasura.io/jwt/claims"]?.["x-hasura-user-id"] ?? null;
    } catch {
        return null; // broken token: show "UNKNOWN" instead of crashing
    }
}