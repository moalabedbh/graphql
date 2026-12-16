import { SIGNIN_URL } from "./url.js";

const TOKEN_KEY = "jwt";

export function getToken() {
    return localStorage.getItem(TOKEN_KEY); // null when logged out
}

export function logout() {
    localStorage.removeItem(TOKEN_KEY);
}

export async function login(identifier, password) {
    // btoa only accepts Latin-1 characters, so we convert to UTF-8 bytes first
    const bytes = new TextEncoder().encode(`${identifier}:${password}`);
    const credentials = btoa(String.fromCharCode(...bytes));

    let res; // declared outside try, because we need it after the block
    try {
        res = await fetch(SIGNIN_URL, {
            method: "POST",
            headers: { Authorization: `Basic ${credentials}` },
        });
    } catch {
        // fetch only throws when no usable response arrived
        throw new Error("Network error. Check your connection and try again.");
    }

    // The server answered, but fetch does not treat 401 or 500 as errors
    if (res.status === 401 || res.status === 403) {
        throw new Error("Wrong username/email or password.");
    }
    if (!res.ok) {
        throw new Error(`Sign-in failed (HTTP ${res.status}). Try again later.`);
    }

    const token = await res.json();
    localStorage.setItem(TOKEN_KEY, token);
}
