import { LoginManager } from "simple-login.js";

const auth = new LoginManager({
    request: fetch,
    getToken: (data) => data.accessToken,
    getUserData: async (payload) => {
        // payload only contains { id: "123" }
        const res = await fetch(`/api/users/${payload.id}`);
        return res.json(); // returns { id, name, email, role }
    }
});

await auth.login("/api/login", { email: "a@b.com", password: "123" });
console.log(auth.getUser()); // full user object now 🎉

// Example with JWT token payload
const theAuth = new LoginManager({
  request: fetch,
  getToken: (data) => data.accessToken,
  getExpiry: (token) => decodeJwt(token).exp * 1000,

  // NEW: define how to get full user profile
  getUserData: async (tokenPayload) => {
    if (tokenPayload.name) return tokenPayload; // already has full info
    const res = await fetch(`/api/users/${tokenPayload.id}`);
    return res.json();
  }
});

