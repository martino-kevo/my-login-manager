import axios from "axios";
import { LoginManager } from "../simple-login.js";

// Example using axios for requests
const auth = new LoginManager({
    request: (url, config) => axios({ url, ...config }), // request function axios
    getToken: (data) => data.accessToken, // extract token from response
});

// Self-invoking async function to demonstrate login and secure requests
(async () => {
    await auth.login("/api/login", { email: "john@doe.com", password: "secret" });

    // secure requests with token auto-injected
    const securedAxios = auth.withAuth(axios);
    const response = await securedAxios("/api/private");
    console.log("Private data:", response.data);
})();
