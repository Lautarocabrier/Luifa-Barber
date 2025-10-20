import { NavLink } from "react-router-dom";
import Button from "./ui/Button";
import { useAuth } from "../hooks/useAuth";

export default function Navbar() {
    const { user, logout } = useAuth();
    const link = "px-3 py-2 rounded-lg text-sm font-medium";
    const active = "bg-white text-black";
    const base = "hover:bg-white/10";

    return (
        <header className="sticky top-0 z-10 backdrop-blur bg-neutral-950/70 border-b border-white/10">
        <div className="mx-auto max-w-5xl px-4 py-3 flex items-center justify-between">
            <NavLink to="/" className="font-semibold">💈 Peluquería</NavLink>
            <nav className="flex items-center gap-2">
            <NavLink to="/turnos" className={({isActive}) => `${link} ${isActive?active:base}`}>Turnos</NavLink>
            {user ? (
                <>
                <span className="text-sm text-neutral-300 hidden sm:inline">{user.name} ({user.role})</span>
                <Button variant="ghost" onClick={logout}>Salir</Button>
                </>
            ) : (
                <NavLink to="/registro" className={({isActive}) => `${link} ${isActive?active:base}`}>Registro</NavLink>
            )}
            </nav>
        </div>
        </header>
    );
    }
