// ✅ Teaches: how to log in, store user, and log out in React.
// ✅ Uses React state to re-render when auth state changes.

import React, { useState } from "react";
import { LoginManager } from "../simple-login.js";

const auth = new LoginManager({
    request: fetch, // request function (fetch or axios or custom)
    getToken: (data) => data.accessToken, // look for token in response
    saveToken: (token) => localStorage.setItem("access_token", token), // save token
    clearToken: () => localStorage.removeItem("access_token"), // clear token
});

// --- Example App ---
// Main App component demonstrating login and logout
export default function App() {
    const [user, setUser] = useState(auth.getUser());

    // Handle login
    async function handleLogin() {
        const loggedInUser = await auth.login("/api/login", {
            email: "demo@react.com",
            password: "1234",
        });
        setUser(loggedInUser);
    }

    function handleLogout() {
        auth.logout("User clicked logout");
        setUser(null);
    }

    return (
        <div style={{ padding: 20 }}>
            <h1>🔐 React Login Demo</h1>
            {user ? (
                <>
                    <p>Welcome, {user.name} 🎉</p>
                    <button onClick={handleLogout}>Logout</button>
                </>
            ) : (
                <>
                    <p>You are not logged in.</p>
                    <button onClick={handleLogin}>Login</button>
                </>
            )}
        </div>
    );
}
