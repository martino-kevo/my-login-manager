// ReactExample.jsx
import React, { useEffect, useState } from "react";
import { LoginManager } from "../simple-login.js";

const auth = new LoginManager({
    refreshUrl: "/api/auth/refresh", // ✅ different endpoint
    getToken: (data) => data.access_token || data.jwt, // ✅ flexible
    autoRefresh: true,
    onLogin: (user) => console.log("Welcome", user.name),
    onLogout: () => console.log("Goodbye!"),
    onError: (err) => console.error("Auth error:", err),
});

export default function App() {
    const [user, setUser] = useState(auth.getUser());

    useEffect(() => {
        // Auto-login if token exists on page load
        if (auth.isLoggedIn()) setUser(auth.getUser());
    }, []);

    async function handleLogin() {
        try {
            const loggedUser = await auth.login("/api/auth/login", {
                email: "john@example.com",
                password: "secret",
            });
            setUser(loggedUser);
        } catch (e) {
            console.error("Login failed", e);
        }
    }

    function handleLogout() {
        auth.logout();
        setUser(null);
    }

    async function loadProtectedData() {
        const securedFetch = auth.withAuth(fetch);
        const res = await securedFetch("/api/private/data");
        const data = await res.json();
        console.log("Secure data:", data);
    }

    return (
        <div>
            {user ? (
                <>
                    <h2>Welcome back, {user.name || "User"} 👋</h2>
                    <button onClick={loadProtectedData}>Load Secure Data</button>
                    <button onClick={handleLogout}>Logout</button>
                </>
            ) : (
                <button onClick={handleLogin}>Login</button>
            )}
        </div>
    );
}
