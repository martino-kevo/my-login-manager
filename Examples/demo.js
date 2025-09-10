import { LoginManager } from "simple-login.js";
import axios from "axios";

// Function to decode JWT token (for expiry extraction)
import { decodeJwt } from "jose"; // or any JWT decode library

const auth = new LoginManager({
  request: (url, config) => axios({ url, ...config }), // axios support
  getToken: (data) => data.accessToken, // extract token from response
  getExpiry: (token) => decodeJwt(token).exp * 1000, // optional for auto-refresh
  autoRefresh: true, // enable auto-refresh
  onLogin: (user) => console.log("✅ Logged in:", user), // login callback
  onLogout: (reason) => console.log("👋 Logged out:", reason), // logout callback
  onError: (err) => console.error("❌ Auth error:", err.message), // error callback
});

// Login
await auth.login("/api/login", { email, password });

// Secure requests
const securedAxios = auth.withAuth(axios);
await securedAxios("/api/private-data");

// Manual refresh
await auth.refresh("/api/refresh");

// Logout
auth.logout("User clicked logout");


// Quick usage examples of different scenarios:

// 1) Token response uses accessToken(camelCase) & custom refresh URL
const aAuth = new LoginManager({
  request: fetch,
  tokenKey: "accessToken", // storage key name (if you want)
  refreshUrl: "/auth/refresh-token", // custom refresh endpoint
  getToken: (data) => data.accessToken, // optional override (default handles variants)
  autoRefresh: true,
  getExpiry: (token) => decodeJwt(token).exp * 1000,
});

// 2) Using axios and a different token key in the response
import axios from "axios";

const bAuth = new LoginManager({
  request: (url, cfg) => axios({ url, ...cfg }),
  getToken: (data) => data.data?.accessToken ?? data.data?.access_token,
  tokenKey: "accessToken", // store under this key
  refreshUrl: "/auth/refresh",
});

// 3) Cookie - based refresh(no token stored client - side)
const cAuth = new LoginManager({
  request: fetch,
  storage: null, // do not store tokens locally
  getToken: () => null, // backend uses cookies, no token returned
  refreshUrl: "/auth/refresh",
});

// Migration notes(if you already used earlier version)

// If you previously relied on the default token name, nothing changes — 
// the default getToken now checks accessToken, access_token, and token.

// To change the refresh endpoint, set refreshUrl 
// in options(or pass a URL to refresh(url) when calling it manually).

// To change the key used in storage, set tokenKey.If 
// you used a custom saveToken / clearToken before, you can keep those.
