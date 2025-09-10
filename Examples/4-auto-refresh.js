import { LoginManager } from "../simple-login.js";
import { decodeJwt } from "jose"; // or any JWT decode library

// Example with auto token refresh
const auth = new LoginManager({
    request: fetch, // request function (fetch or axios or custom)
    getToken: (data) => data.accessToken, // look for token in response
    getExpiry: (token) => decodeJwt(token).exp * 1000, // extract expiry from JWT
    autoRefresh: true, // enable auto-refresh
    onRefresh: () => console.log("♻️ Token refreshed!"), // refresh callback
});

// Self-invoking async function to demonstrate login and auto-refresh
(async () => {
    await auth.login("/api/login", { email: "refresh@baby.com", password: "123" });
    console.log("Waiting for token to refresh automatically...");
})();
