// basicExample.js
import { LoginManager } from "../simple-login.js";

const auth = new LoginManager({
    refreshUrl: "/api/refresh", // ✅ custom refresh endpoint
    getToken: (data) => data.token, // ✅ use custom key if API doesn't use "accessToken"
    autoRefresh: true,
    onLogin: (user) => console.log("✅ Logged in!", user),
    onLogout: (reason) => console.log("🚪 Logged out:", reason),
    onRefresh: (user) => console.log("♻️ Token refreshed for", user),
    onError: (err) => console.error("❌ Auth error:", err),
});

// Login manually
async function doLogin() {
    try {
        const user = await auth.login("/api/login", {
            username: "demo",
            password: "123456",
        });
        console.log("Current user:", auth.getUser());

        // Use secured fetch
        const securedFetch = auth.withAuth(fetch);
        const res = await securedFetch("/api/protected");
        console.log("Protected data:", await res.json());

    } catch (e) {
        console.error("Login failed:", e);
    }
}

// Manual refresh (if needed)
async function manualRefresh() {
    await auth.refresh();
}

doLogin();
