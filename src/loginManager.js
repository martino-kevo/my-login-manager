// loginManager.js
import { decodeJwt } from "jose"; // lightweight, works in node + browser

export class LoginManager {
    constructor(options = {}) {
        // defaults (do not reference `this` here)
        const defaults = {
            request: typeof fetch !== "undefined" ? fetch : null,
            tokenKey: "access_token", // storage key name (can be "accessToken" if you want)
            refreshUrl: "/api/refresh", // default refresh endpoint (customize!)
            // default token extraction: supports many common names
            getToken: (data) =>
                data?.accessToken ?? data?.access_token ?? data?.token ?? null,
            getExpiry: null, // optional: (token, payload) => timestamp(ms)
            getUserData: null, // optional: (payload, token) => Promise<user>
            autoRefresh: false,
            onLogin: () => { },
            onLogout: () => { },
            onRefresh: () => { },
            onError: (err, ctx) => console.error(`[LoginManager ${ctx} error]:`, err),
        };

        // merge user options
        this.options = { ...defaults, ...options };

        // storage: prefer provided, else localStorage if available, else null
        this.storage =
            typeof options.storage !== "undefined"
                ? options.storage
                : typeof localStorage !== "undefined"
                    ? localStorage
                    : null;

        // if user didn't pass saveToken / clearToken, create defaults that use storage + tokenKey
        if (!this.options.saveToken) {
            this.options.saveToken = (token) => {
                try {
                    if (this.storage && this.options.tokenKey && token != null) {
                        this.storage.setItem(this.options.tokenKey, token);
                    }
                } catch (err) {
                    this.options.onError(err, "saveToken");
                }
            };
        }
        if (!this.options.clearToken) {
            this.options.clearToken = () => {
                try {
                    if (this.storage && this.options.tokenKey) {
                        this.storage.removeItem(this.options.tokenKey);
                    }
                } catch (err) {
                    this.options.onError(err, "clearToken");
                }
            };
        }

        // internal state
        this.token = null;
        this.user = null;
        this.expiry = null;
        this.refreshTimer = null;
        this.refreshing = null; // to queue refresh calls

        // attempt to load existing token (if any)
        this._loadToken();
    }

    // load token from storage (if any) and parse user
    _loadToken() {
        try {
            if (this.storage && this.options.tokenKey) {
                const t = this.storage.getItem(this.options.tokenKey);
                if (t) {
                    this.token = t;
                    // parse user (async but fire-and-forget is fine here)
                    this._parseUser(this.token).catch((err) =>
                        this.options.onError(err, "loadToken")
                    );
                }
            }
        } catch (err) {
            this.options.onError(err, "loadToken");
        }
    }

    // decode token, extract user info, fetch full profile if needed
    async _parseUser(token) {
        if (!token) {
            this.user = null;
            return;
        }
        try {
            // decodeJwt will throw if token is not decodable — handle gracefully
            const payload = decodeJwt(token);

            if (this.options.getUserData) {
                // allow user to fetch full user profile if payload is minimal
                this.user = await this.options.getUserData(payload, token);
            } else {
                // default: use payload as user
                this.user = payload;
            }

            if (this.options.getExpiry) {
                this.expiry = this.options.getExpiry(token, payload);
                this._maybeScheduleRefresh();
            }
        } catch (err) {
            // token may be opaque or invalid — surface error but don't crash
            this.options.onError(err, "decode");
            this.user = null;
        }
    }

    // perform login: POST to url with body, extract token, parse user, call onLogin
    async login(url, body, config = {}) {
        try {
            const res = await this.options.request(url, {
                method: "POST",
                headers: { "Content-Type": "application/json", ...(config.headers || {}) },
                body: JSON.stringify(body),
                ...config,
            });

            if (!res.ok) throw new Error("Login failed");

            // handle both fetch Response and axios-like responses
            const data = res.json ? await res.json() : res.data ?? res;
            this.token = this.options.getToken(data);

            // save (if any)
            if (this.token) this.options.saveToken(this.token);

            await this._parseUser(this.token);
            this.options.onLogin(this.user);

            return this.user;
        } catch (err) {
            this.options.onError(err, "login");
            throw err;
        }
    }

    // clear token and user info and call onLogout
    logout(reason = "Manual logout") {
        try {
            this.token = null;
            this.user = null;
            this.expiry = null;
            this.options.clearToken();
            clearTimeout(this.refreshTimer);
            // if a refresh is in-flight, drop it
            this.refreshing = null;
            this.options.onLogout(reason);
        } catch (err) {
            this.options.onError(err, "logout");
        }
    }

    // refresh the token using the refresh endpoint
    async refresh(url, config = {}) {
        // allow passing custom URL; fall back to configured refreshUrl
        const refreshEndpoint = url ?? this.options.refreshUrl;
        if (!refreshEndpoint) {
            this.options.onError(
                new Error("No refresh endpoint configured"),
                "refresh"
            );
            return this.logout("No refresh endpoint");
        }

        // queue parallel refresh calls
        if (this.refreshing) return this.refreshing;

        // start the refresh call
        this.refreshing = (async () => {
            try {
                const res = await this.options.request(refreshEndpoint, {
                    method: "POST",
                    headers: { ...(config.headers || {}) },
                    ...config,
                });

                if (!res.ok) throw new Error("Refresh token failed");

                const data = res.json ? await res.json() : res.data ?? res;
                this.token = this.options.getToken(data);

                if (this.token) this.options.saveToken(this.token);
                await this._parseUser(this.token);
                this.options.onRefresh(this.user);

                return this.user;
            } catch (err) {
                this.options.onError(err, "refresh");
                this.logout("Refresh failed");
            } finally {
                this.refreshing = null;
            }
        })();

        return this.refreshing;
    }

    // schedule a refresh if autoRefresh is enabled and we have an expiry time
    _maybeScheduleRefresh() {
        try {
            if (!this.options.autoRefresh || !this.expiry) return;

            const now = Date.now();
            const msUntilRefresh = this.expiry - now - 30000; // refresh 30s early
            if (msUntilRefresh > 0) {
                clearTimeout(this.refreshTimer);
                this.refreshTimer = setTimeout(
                    () => this.refresh(this.options.refreshUrl),
                    msUntilRefresh
                );
            }
        } catch (err) {
            this.options.onError(err, "scheduleRefresh");
        }
    }

    getUser() {
        return this.user;
    }

    getToken() {
        return this.token;
    }

    isLoggedIn() {
        return !!this.token && !!this.user;
    }

    // Higher-order function to wrap fetch/axios calls with auth header
    withAuth(requestFn) {
        return async (url, config = {}) => {
            try {
                const headers = { ...(config.headers || {}) };
                if (this.token) headers.Authorization = `Bearer ${this.token}`;
                return requestFn(url, { ...config, headers });
            } catch (err) {
                this.options.onError(err, "withAuth");
                throw err;
            }
        };
    }
}
