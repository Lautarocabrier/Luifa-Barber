import { createContext, useContext, useEffect, useState } from "react";
import type { User, Role } from "../types";

type AuthCtx = {
    user: User | null;
    register: (data: { name: string; email: string; pass: string; role?: Role }) => string | null; // null = ok; string = error
    login: (data: { name: string; pass: string }) => string | null;
    logout: () => void;
    };

    const Ctx = createContext<AuthCtx | null>(null);

    function loadUsers(): User[] {
    return JSON.parse(localStorage.getItem("users") ?? "[]");
    }
    function saveUsers(users: User[]) {
    localStorage.setItem("users", JSON.stringify(users));
    }

    export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);

    useEffect(() => {
        const saved = localStorage.getItem("auth_user");
        if (saved) setUser(JSON.parse(saved));
    }, []);

    const register: AuthCtx["register"] = ({ name, email, pass, role }) => {
        const users = loadUsers();
        if (users.some(u => u.name.toLowerCase() === name.toLowerCase()))
        return "Ese nombre ya está en uso.";
        if (users.some(u => u.email.toLowerCase() === email.toLowerCase()))
        return "Ese email ya está registrado.";
        const newUser: User = {
        id: crypto.randomUUID(),
        name: name.trim(),
        email: email.trim().toLowerCase(),
        pass, // ⚠️ DEMO: sin hash
        role: email === "admin@pelu.com" ? "admin" : (role ?? "client"),
        };
        const next = [...users, newUser];
        saveUsers(next);
        setUser(newUser);
        localStorage.setItem("auth_user", JSON.stringify(newUser));
        return null;
    };

    const login: AuthCtx["login"] = ({ name, pass }) => {
        const users = loadUsers();
        const u = users.find(u => u.name.toLowerCase() === name.toLowerCase() && u.pass === pass);
        if (!u) return "Nombre o contraseña incorrectos.";
        setUser(u);
        localStorage.setItem("auth_user", JSON.stringify(u));
        return null;
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem("auth_user");
    };

    return <Ctx.Provider value={{ user, register, login, logout }}>{children}</Ctx.Provider>;
    }

    export function useAuth() {
    const ctx = useContext(Ctx);
    if (!ctx) throw new Error("useAuth must be used within AuthProvider");
    return ctx;
    }
