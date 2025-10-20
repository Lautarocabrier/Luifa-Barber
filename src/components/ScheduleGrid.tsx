    import Button from "./ui/Button";
    import type { Slot } from "../types";
    import { useAuth } from "../hooks/useAuth";

    type Props = {
    slots: Slot[];
    onReserve: (slotId: string) => void;
    onAdminEdit?: (slotId: string, action: "free" | "remove" | "edit") => void;
    };

    export default function ScheduleGrid({ slots, onReserve, onAdminEdit }: Props) {
    const { user } = useAuth();
    const isAdmin = user?.role === "admin";

    if (!slots.length) {
        return <div className="card text-center"><p className="muted">No hay turnos para este día.</p></div>;
    }

    return (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {slots.map(s => (
            <article key={s.id} className="card flex items-center justify-between">
            <div>
                <p className="font-semibold">{s.time} <span className="muted text-xs">({s.duration}m)</span></p>
                {!s.taken && <p className="text-sm muted">Disponible</p>}
                {s.taken && (
                <p className="text-sm">
                    <span className="text-yellow-300/90">Reservado</span>
                    {isAdmin && s.byName && <span className="muted"> · {s.byName}</span>}
                </p>
                )}
            </div>

            {isAdmin ? (
                <div className="flex gap-2">
                <Button variant="ghost" onClick={() => onAdminEdit?.(s.id, "edit")}>Editar</Button>
                <Button variant="danger" disabled={!s.taken} onClick={() => onAdminEdit?.(s.id, "free")}>Liberar</Button>
                <Button variant="ghost" onClick={() => onAdminEdit?.(s.id, "remove")}>Borrar</Button>
                </div>
            ) : (
                <Button
                variant={s.taken ? "ghost" : "primary"}
                disabled={s.taken || !user}
                title={!user ? "Ingresá para reservar" : s.taken ? "Ocupado" : "Reservar"}
                onClick={() => onReserve(s.id)}
                >
                {s.taken ? "Ocupado" : user ? "Reservar" : "Ingresá"}
                </Button>
            )}
            </article>
        ))}
        </div>
    );
}
