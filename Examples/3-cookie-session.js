import { LoginManager } from "../simple-login.js";

// Example using cookie-based session (no token needed)
const auth = new LoginManager({
    request: fetch, // request function
    storage: null, // no localStorage
    getToken: () => null, // no token needed
});

// Self-invoking async function to demonstrate login and secure requests
(async () => {
    await auth.login("/api/login", { email: "cookie@demo.com", password: "cookies" });
    console.log("User:", auth.getUser());

    // No token injection needed, cookies are auto-sent
    const res = await fetch("/api/private");
    console.log("Private data:", await res.json());
})();
