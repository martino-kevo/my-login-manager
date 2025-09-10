import { LoginManager } from "../simple-login.js";

// Basic usage example with auto token refresh
const auth = new LoginManager({
    request: fetch, // request function (fetch or axios or custom)
    getToken: (data) => data.accessToken, // look for token in response
    autoRefresh: true, // enable auto-refresh
});

// Self-invoking async function to demonstrate login, secure request, refresh, and logout
(async () => {
    await auth.login("/api/login", { email: "john@doe.com", password: "1234" });
    console.log("User:", auth.getUser());

    const securedFetch = auth.withAuth(fetch);
    const res = await securedFetch("/api/secure");
    console.log("Secure data:", await res.json());

    await auth.refresh("/api/refresh");
})();

// const auth = new LoginManager({
//   onError: (err, ctx) => {
//     console.error(`[Auth Error: ${ctx}]`, err);
//     if (ctx === "refresh") alert("Session expired, please log in again.");
//   }
// });

