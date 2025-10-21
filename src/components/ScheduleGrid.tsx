import Button from "./ui/Button";
import type { Slot } from "../types";
import { useAuth } from "../hooks/useAuth";

type Props = {
    slots: Slot[];
    onReserve: (slotId: string) => void;
    onAdminEdit?: (slotId: string, action: "free" | "remove" | "edit" | "assign") => void;
    onAskChange?: (slotId: string) => void;   // cliente pide cambio
    onViewRequest?: (slotId: string) => void; // admin ve solicitud
    };

    export default function ScheduleGrid({ slots, onReserve, onAdminEdit, onAskChange, onViewRequest }: Props) {
    const { user } = useAuth();
    const isAdmin = user?.role === "admin";

    if (!slots.length) return <div className="card text-center"><p className="muted">No hay turnos para este día.</p></div>;

    return (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {slots.map((s) => {
            const isMine = !!user && s.taken && s.by === user.email;
            const hasReq = !!s.request;

            return (
            <article key={s.id} className="card flex items-center justify-between gap-3">
                <div className="min-w-0">
                <p className="font-semibold">
                    {s.time} <span className="muted text-xs">({s.duration}m)</span>
                </p>
                {!s.taken && <p className="text-sm muted">Disponible</p>}
                {s.taken && (
                    <p className="text-sm">
                    <span className="text-yellow-300/90">Reservado</span>
                    {isAdmin && s.byName && <span className="muted"> · {s.byName}</span>}
                    </p>
                )}
                {isAdmin && hasReq && <p className="mt-1 badge">Solicitud de cambio</p>}
                </div>

                {isAdmin ? (
                <div className="flex flex-wrap gap-2 justify-end">
                    {hasReq && <Button variant="primary" onClick={() => onViewRequest?.(s.id)}>Ver solicitud</Button>}
                    <Button variant="ghost" onClick={() => onAdminEdit?.(s.id, "edit")}>Editar</Button>
                    <Button variant="ghost" onClick={() => onAdminEdit?.(s.id, "assign")}>
                    {s.taken ? "Cambiar cliente" : "Asignar"}
                    </Button>
                    <Button variant="danger" disabled={!s.taken} onClick={() => onAdminEdit?.(s.id, "free")}>Liberar</Button>
                    <Button variant="ghost" onClick={() => onAdminEdit?.(s.id, "remove")}>Borrar</Button>
                </div>
                ) : (
                <div className="flex flex-wrap gap-2 justify-end">
                    {!s.taken && <Button onClick={() => onReserve(s.id)}>Reservar</Button>}
                    {isMine && <Button variant="ghost" onClick={() => onAskChange?.(s.id)}>Solicitar cambio</Button>}
                </div>
                )}
            </article>
            );
        })}
        </div>
    );
    }
