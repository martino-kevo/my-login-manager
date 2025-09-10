import { LoginManager } from "../simple-login.js";

// Example with custom in-memory token storage
let memoryToken = null;

const auth = new LoginManager({
    request: fetch, // request function (fetch or axios or custom)
    saveToken: (token) => (memoryToken = token), // save token in memory
    clearToken: () => (memoryToken = null), // clear token from memory
    getToken: (data) => data.accessToken, // look for token in response
});

// Self-invoking async function to demonstrate login/logout
(async () => {
    await auth.login("/api/login", { email: "memory@baby.com", password: "xyz" });
    console.log("Token in memory:", memoryToken);
})();
