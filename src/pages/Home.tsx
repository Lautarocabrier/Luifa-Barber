import { useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import Button from "../components/ui/Button";
import { useAuth } from "../hooks/useAuth";

export default function Home() {
    const { user } = useAuth();
    const navigate = useNavigate();
    return (
        <section className="grid gap-4">
        <div className="grid gap-2">
            <h1 className="text-3xl font-bold">Turnos online</h1>
            <p className="text-neutral-300">
            Elegí tu horario en segundos. {user ? "Ya podés reservar." : "Registrate o iniciá sesión para reservar."}
            </p>
        </div>
        <div className="flex flex-wrap gap-2">
            <Link to="/turnos"><Button>Ver turnos</Button></Link>
            {!user && <Link to="/registro"><Button variant="ghost">Registrarme / Ingresar</Button></Link>}
        </div>
        </section>
    );
    }
