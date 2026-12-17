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
