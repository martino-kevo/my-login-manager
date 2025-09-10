export type LoginManagerErrorContext =
    | "loadToken"
    | "saveToken"
    | "clearToken"
    | "login"
    | "logout"
    | "refresh"
    | "decode"
    | "scheduleRefresh"
    | "withAuth";

export interface LoginManagerOptions<User = any, TokenPayload = any> {
    /** request function (fetch or axios wrapper) */
    request?: (url: string, config?: any) => Promise<any>;

    /** key name used for storage (defaults to "access_token") */
    tokenKey?: string;

    /** default refresh endpoint used for auto refresh (defaults to "/api/refresh") */
    refreshUrl?: string | null;

    /** extract access token from server response (default checks accessToken|access_token|token) */
    getToken?: (data: any) => string | null;

    /** optional storage (localStorage by default if available) */
    storage?: Storage | null;

    /** where and how to save token (default uses storage + tokenKey) */
    saveToken?: (token: string) => void;

    /** how to clear stored token */
    clearToken?: () => void;

    /** calculate token expiry timestamp (ms) for auto-refresh */
    getExpiry?: (token: string, payload?: TokenPayload) => number;

    /** fetch full user when token payload is minimal */
    getUserData?: (payload: TokenPayload, token: string) => Promise<User>;

    /** enable automatic refresh scheduling */
    autoRefresh?: boolean;

    onLogin?: (user: User) => void;
    onLogout?: (reason: string) => void;
    onRefresh?: (user: User) => void;

    onError?: (error: unknown, context: LoginManagerErrorContext) => void;
}

export class LoginManager<User = any, TokenPayload = any> {
    constructor(options?: LoginManagerOptions<User, TokenPayload>);

    login(url: string, body?: any, config?: any): Promise<User>;
    logout(reason?: string): void;
    refresh(url?: string, config?: any): Promise<User | void>;
    getUser(): User | null;
    getToken(): string | null;
    isLoggedIn(): boolean;
    withAuth<T extends (...args: any[]) => any>(requestFn: T): T;
}
