import { LoginManager } from "../simple-login.js";

// Example demonstrating forced logout on refresh failure
const auth = new LoginManager({
    request: fetch, // request function (fetch or axios or custom)
    getToken: (data) => data.accessToken, // look for token in response
    onLogout: (reason) => console.log("🔴 Forced logout:", reason), // logout callback
});

// Self-invoking async function to demonstrate login and forced logout
(async () => {
    await auth.login("/api/login", { email: "fail@demo.com", password: "ok" });

    console.log("Now forcing refresh to fail...");
    await auth.refresh("/api/refresh-that-fails"); // will trigger logout automatically
})();
