// src/pages/Appointments.tsx
import { useEffect, useMemo, useState } from "react";
import DayTabs from "../components/DayTabs";
import ScheduleGrid from "../components/ScheduleGrid";
import Button from "../components/ui/Button";
import type { Slot } from "../types";
    import {
    DAYS,
    loadSlots,
    saveSlots,
    reserve,
    free,
    remove,
    baseWeek,
    addSlot,
    editSlot,
    userHasTurnThisWeek,
    } from "../utils/slots";
    import { useAuth } from "../hooks/useAuth";
    import { Link } from "react-router-dom";
    import Select from "../components/ui/Select";

    export default function Appointments() {
    const [slots, setSlots] = useState<Slot[]>([]);
    const [day, setDay] = useState<string>(DAYS[0]);
    const { user } = useAuth();
    const isAdmin = user?.role === "admin";

    useEffect(() => {
        setSlots(loadSlots());
    }, []);

    function update(next: Slot[]) {
        setSlots(next);
        saveSlots(next);
    }

    const daySlots = useMemo(() => slots.filter((s) => s.day === day), [slots, day]);

    function onReserve(slotId: string) {
        if (!user) return;
        if (userHasTurnThisWeek(slots, user)) {
        alert("Solo podés tener 1 turno por semana.");
        return;
        }
        const next = reserve(slots, slotId, user);
        if (next === slots) return alert("No se pudo reservar.");
        update(next);
        alert("¡Turno reservado!");
    }

    function onAdminEdit(slotId: string, action: "free" | "remove" | "edit") {
        if (!isAdmin) return;
        if (action === "free") return update(free(slots, slotId));
        if (action === "remove") return update(remove(slots, slotId));

        const newTime = prompt("Nueva hora (HH:MM):", "10:00");
        if (!newTime || !/^\d{2}:\d{2}$/.test(newTime)) return;
        const dur = Number(prompt("Duración (minutos):", "30") ?? "30");
        if (!Number.isFinite(dur) || dur <= 0) return;
        update(editSlot(slots, slotId, newTime, dur));
    }

    function resetWeek() {
        if (confirm("Esto borra todas las reservas y recrea la semana. ¿Continuar?")) {
        update(baseWeek());
        }
    }

    function handleAddSlot(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        // day viene del estado (Select custom manda hidden input "day" también)
        const d = (fd.get("day") as string) || day;
        const t = String(fd.get("time"));
        const dur = Number(fd.get("duration") || 30);
        update(addSlot(slots, d, t, dur));
        (e.target as HTMLFormElement).reset();
    }

    return (
        <section className="grid gap-4">
        <header className="grid gap-1">
            <h2 className="text-2xl font-semibold">Turnos de la semana</h2>
            <p className="muted text-sm">
            {user ? (
                isAdmin ? (
                "Modo administrador"
                ) : (
                "Elegí tu horario disponible"
                )
            ) : (
                <>
                Para reservar necesitás ingresar.{" "}
                <Link to="/registro" className="underline">
                    Ir a registro / ingreso
                </Link>
                </>
            )}
            </p>
        </header>

        <DayTabs days={DAYS} value={day} onChange={setDay} />

        {isAdmin && (
            <div className="card grid gap-3">
            <h3 className="font-semibold">Administrar horarios</h3>
            <form onSubmit={handleAddSlot} className="grid gap-2 sm:grid-cols-4">
                {/* Select oscuro (custom) */}
                <Select
                name="day"
                value={day}
                onChange={setDay}
                options={DAYS.map((d) => ({ label: d, value: d }))}
                />

                <input
                name="time"
                type="time"
                defaultValue="10:00"
                className="rounded-xl bg-white/5 text-white border border-white/10 px-3 py-2"
                />

                <input
                name="duration"
                type="number"
                min={5}
                step={5}
                defaultValue={30}
                className="rounded-xl bg-white/5 text-white border border-white/10 px-3 py-2"
                />

                <Button type="submit" className="sm:justify-self-start">
                Agregar horario
                </Button>
            </form>

            <div className="flex gap-2">
                <Button variant="danger" onClick={resetWeek}>
                Reiniciar semana
                </Button>
            </div>
            </div>
        )}

        <ScheduleGrid slots={daySlots} onReserve={onReserve} onAdminEdit={onAdminEdit} />
        </section>
    );
    }
