import { LoginManager } from "../simple-login.js";

interface MyUser {
    id: string;
    name: string;
    email: string;
}

const auth = new LoginManager<MyUser>({
    getToken: (data) => data.accessToken,
    getUserData: async (payload) => {
        const res = await fetch(`/api/users/${payload.id}`);
        return res.json() as Promise<MyUser>;
    }
});

(async () => {
    const user = await auth.login("/api/login", { email: "a@b.com", password: "123" });
    console.log(user.name); // ✅ Type-safe
})();
