// ✅ Teaches: using React Context + Provider, auto-refresh, 
// and secure fetch across the app.

// ✅ More “real-world” — perfect for production apps.

import React, { createContext, useContext, useEffect, useState } from "react";
import { LoginManager } from "../simple-login.js";
import { decodeJwt } from "jose"; // or any JWT decoder

// --- Setup LoginManager ---
const auth = new LoginManager({
    request: fetch, // request function (fetch or axios or custom)
    getToken: (data) => data.accessToken, // look for token in response
    getExpiry: (token) => decodeJwt(token).exp * 1000, // extract expiry from JWT
    autoRefresh: true, // enable auto-refresh
    saveToken: (token) => localStorage.setItem("access_token", token), // save token
    clearToken: () => localStorage.removeItem("access_token"), // clear token
    onRefresh: () => console.log("♻️ Token auto-refreshed"), // refresh callback
});

// --- Context ---
const AuthContext = createContext();

// Provider component to wrap the app and provide auth state
export function AuthProvider({ children }) {
    const [user, setUser] = useState(auth.getUser());

    async function login(email, password) {
        const loggedInUser = await auth.login("/api/login", { email, password });
        setUser(loggedInUser);
    }

    function logout() {
        auth.logout("User clicked logout");
        setUser(null);
    }

    return (
        <AuthContext.Provider value={{ user, login, logout, securedFetch: auth.withAuth(fetch) }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}

// --- Example App ---
export default function App() {
    return (
        <AuthProvider>
            <MainScreen />
        </AuthProvider>
    );
}

// Main screen component demonstrating login, logout, and secure fetch
function MainScreen() {
    const { user, login, logout, securedFetch } = useAuth();

    // Function to load secure data
    async function loadSecret() {
        const res = await securedFetch("/api/secret");
        console.log("Secret data:", await res.json());
    }

    return (
        <div style={{ padding: 20 }}>
            <h1>🔐 Advanced React Auth</h1>
            {user ? (
                <>
                    <p>Welcome back, {user.name}</p>
                    <button onClick={logout}>Logout</button>
                    <button onClick={loadSecret}>Load Secret Data</button>
                </>
            ) : (
                <>
                    <p>Please log in:</p>
                    <button onClick={() => login("john@react.com", "1234")}>Login</button>
                </>
            )}
        </div>
    );
}
