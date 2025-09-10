import { LoginManager } from "../simple-login.js";

// Basic usage example with fetch and localStorage
// This example assumes the login endpoint returns a JSON object

const auth = new LoginManager({
    request: fetch, // request function (fetch or axios or custom)
    getToken: (data) => data.accessToken, // look for token in response
    saveToken: (token) => localStorage.setItem("access_token", token), // save token
    clearToken: () => localStorage.removeItem("access_token"), // clear token
    onLogin: (user) => console.log("✅ Logged in as", user.name), // login callback
});

// Self-invoking async function to demonstrate login/logout
(async () => {
    console.log("Logging in...");
    await auth.login("/api/login", { email: "baby@demo.com", password: "1234" });

    console.log("User info:", auth.getUser());
    console.log("Am I logged in?", auth.isLoggedIn());

    console.log("Now logging out...");
    auth.logout("Baby clicked logout");
})();

// const auth = new LoginManager({
//   onError: (err, ctx) => {
//     if (ctx === "refresh") {
//       console.warn("Refresh failed, logging user out...");
//     }
//     console.error(`[Auth ${ctx} error]`, err);
//   }
// });

