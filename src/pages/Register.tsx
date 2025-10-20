import type { FormEvent } from "react";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
import { useAuth } from "../hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

export default function Register() {
    const { register, login } = useAuth();
    const navigate = useNavigate();
    const [mode, setMode] = useState<"login" | "register">("register");
    const [msg, setMsg] = useState("");

    function onRegister(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        const name  = String(fd.get("r_name")  || "").trim();
        const email = String(fd.get("r_email") || "").trim().toLowerCase();
        const pass  = String(fd.get("r_pass")  || "");
        if (!name || !email || pass.length < 4) return setMsg("Completá todos los campos (contraseña min. 4).");
        const err = register({ name, email, pass });
        if (err) return setMsg(err);
        navigate("/turnos");
    }

    function onLogin(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        const name = String(fd.get("l_name") || "").trim();
        const pass = String(fd.get("l_pass") || "");
        const err = login({ name, pass });
        if (err) return setMsg(err);
        navigate("/turnos");
    }

    return (
        <section className="grid gap-6 max-w-md mx-auto">
        <div className="flex gap-2">
            <button className={`tab ${mode==="register"?"tab-active":""}`} onClick={()=>setMode("register")}>Registrarme</button>
            <button className={`tab ${mode==="login"?"tab-active":""}`} onClick={()=>setMode("login")}>Ingresar</button>
        </div>

        {mode==="register" ? (
            <form onSubmit={onRegister} className="card grid gap-3">
            <Input name="r_name" label="Nombre (usuario)" placeholder="juan23" required />
            <Input name="r_email" label="Email" type="email" placeholder="correo@gmail.com" required />
            <Input name="r_pass" label="Contraseña" type="password" placeholder="••••" required />
            <Button type="submit" full>Crear cuenta</Button>
            </form>
        ) : (
            <form onSubmit={onLogin} className="card grid gap-3">
            <Input name="l_name" label="Nombre (usuario)" placeholder="juan23" required />
            <Input name="l_pass" label="Contraseña" type="password" placeholder="••••" required />
            <Button type="submit" full>Ingresar</Button>
            </form>
        )}

        {msg && <p className="text-sm text-red-400">{msg}</p>}

        <p className="text-xs muted text-center">
            Admin: registrate con <strong>admin@pelu.com</strong> para tener permisos de peluquero.
        </p>
        </section>
    );
    }
