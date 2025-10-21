import { useEffect, useMemo, useState } from "react";
import DayTabs from "../components/DayTabs";
import ScheduleGrid from "../components/ScheduleGrid";
import Button from "../components/ui/Button";
import Modal from "../components/ui/Modal";
import Select from "../components/ui/Select";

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
    setChangeRequest,
    resolveChangeRequest,
    assignSlot, // 👈 NUEVO
    } from "../utils/slots";
    import { useAuth } from "../hooks/useAuth";
    import { Link } from "react-router-dom";

    export default function Appointments() {
    const [slots, setSlots] = useState<Slot[]>([]);
    const [day, setDay] = useState<string>(DAYS[0]);
    const { user } = useAuth();
    const isAdmin = user?.role === "admin";

    // Modales
    const [confirm, setConfirm] = useState<{ open: boolean; text: string; onYes?: () => void }>({ open: false, text: "" });
    const [askChange, setAskChange] = useState<{ open: boolean; slotId?: string; text: string }>({ open: false, text: "" });
    const [viewReq, setViewReq] = useState<{ open: boolean; slot?: Slot; response: string }>({ open: false, response: "" });

    useEffect(() => { setSlots(loadSlots()); }, []);
    function update(next: Slot[]) { setSlots(next); saveSlots(next); }

    const daySlots = useMemo(() => slots.filter(s => s.day === day), [slots, day]);

    function onReserve(slotId: string) {
        if (!user) return;
        if (userHasTurnThisWeek(slots, user)) {
        alert("Solo podés tener 1 turno por semana.");
        return;
        }
        setConfirm({
        open: true,
        text: "¿Confirmás reservar este turno?",
        onYes: () => update(reserve(slots, slotId, user)),
        });
    }

    function onAdminEdit(slotId: string, action: "free" | "remove" | "edit" | "assign") {
        if (!isAdmin) return;

            if (action === "assign") {
        const nameInput = prompt("Nombre del cliente:");
        if (nameInput == null) return; // canceló
        const name = nameInput.trim();
        if (!name) return;

        const emailInput = prompt("Email del cliente (para referencia):");
        if (emailInput == null) return; // canceló
        const email = emailInput.trim().toLowerCase();
        const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
        if (!isEmail) { alert("Email inválido."); return; }

        setConfirm({
            open: true,
            text: `¿Asignar el turno a ${name}?`,
            onYes: () => update(assignSlot(slots, slotId, name, email)),
        });
        return;
        }


        if (action === "edit") {
        const newTime = prompt("Nueva hora (HH:MM):", "10:00");
        if (!newTime || !/^\d{2}:\d{2}$/.test(newTime)) return;
        const dur = Number(prompt("Duración (minutos):", "30") ?? "30");
        if (!Number.isFinite(dur) || dur <= 0) return;
        setConfirm({
            open: true,
            text: `¿Guardar cambios? (${newTime}, ${dur}m)`,
            onYes: () => update(editSlot(slots, slotId, newTime, dur)),
        });
        return;
        }

        if (action === "free") {
        setConfirm({ open: true, text: "¿Querés liberar este turno?", onYes: () => update(free(slots, slotId)) });
        return;
        }

        if (action === "remove") {
        setConfirm({ open: true, text: "¿Seguro que querés borrar este horario?", onYes: () => update(remove(slots, slotId)) });
        return;
        }
    }

    function resetWeek() {
        setConfirm({
        open: true,
        text: "Esto borra todas las reservas y recrea la semana. ¿Continuar?",
        onYes: () => update(baseWeek()),
        });
    }

    function handleAddSlot(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        const d = String(fd.get("day") || day);
        const t = String(fd.get("time"));
        const dur = Number(fd.get("duration") || 30);
        setConfirm({
        open: true,
        text: `¿Agregar ${d} ${t} (${dur}m)?`,
        onYes: () => update(addSlot(slots, d, t, dur)),
        });
        (e.target as HTMLFormElement).reset();
    }

    // Cliente: solicitar cambio
    function openAskChange(slotId: string) { setAskChange({ open: true, slotId, text: "" }); }
    function submitAskChange() {
        if (!user || !askChange.slotId) return setAskChange({ open:false, text:"" });
        if (!askChange.text.trim()) return alert("Escribí el pedido de cambio.");
        const req = { text: askChange.text.trim(), fromName: user.name, fromEmail: user.email, date: Date.now() };
        update(setChangeRequest(slots, askChange.slotId, req));
        setAskChange({ open:false, text:"" });
    }

    // Admin: ver solicitud
    function openViewReq(slotId: string) {
        const slot = slots.find(s => s.id === slotId);
        if (!slot) return;
        setViewReq({ open: true, slot, response: slot.request?.adminNote ?? "" });
    }
    function submitViewReq() {
        if (!viewReq.slot) return setViewReq({ open:false, slot: undefined, response: "" });
        update(resolveChangeRequest(slots, viewReq.slot.id, viewReq.response.trim() || undefined));
        setViewReq({ open:false, slot: undefined, response: "" });
    }

    return (
        <section className="grid gap-4">
        <header className="grid gap-1">
            <h2 className="text-2xl font-semibold">Turnos de la semana</h2>
            <p className="muted text-sm">
            {user ? (isAdmin ? "Modo administrador" : "Elegí tu horario disponible") : (
                <>Para reservar necesitás ingresar. <Link to="/registro" className="underline">Ir a registro / ingreso</Link></>
            )}
            </p>
        </header>

        <DayTabs days={DAYS} value={day} onChange={setDay} />

        {isAdmin && (
            <div className="card grid gap-3">
            <h3 className="font-semibold">Administrar horarios</h3>
            <form onSubmit={handleAddSlot} className="grid gap-2 sm:grid-cols-4">
                <Select name="day" value={day} onChange={setDay} options={DAYS.map(d => ({ label: d, value: d }))} />
                <input name="time" type="time" defaultValue="10:00" className="rounded-xl bg-white/5 text-white border border-white/10 px-3 py-2" />
                <input name="duration" type="number" min={5} step={5} defaultValue={30} className="rounded-xl bg-white/5 text-white border border-white/10 px-3 py-2" />
                <Button type="submit" className="sm:justify-self-start">Agregar horario</Button>
            </form>
            <div className="flex gap-2">
                <Button variant="danger" onClick={resetWeek}>Reiniciar semana</Button>
            </div>
            </div>
        )}

        <ScheduleGrid
            slots={daySlots}
            onReserve={onReserve}
            onAdminEdit={onAdminEdit}
            onAskChange={(id) => openAskChange(id)}
            onViewRequest={(id) => openViewReq(id)}
        />

        {/* Confirmación genérica */}
        <Modal
            open={confirm.open}
            title="Confirmar acción"
            onClose={() => setConfirm({ open:false, text:"" })}
            actions={
            <>
                <Button variant="ghost" onClick={() => setConfirm({ open:false, text:"" })}>Cancelar</Button>
                <Button onClick={() => { confirm.onYes?.(); setConfirm({ open:false, text:"" }); }}>Aceptar</Button>
            </>
            }
        >
            <p className="muted">{confirm.text}</p>
        </Modal>

        {/* Cliente: Solicitar cambio */}
        <Modal
            open={askChange.open}
            title="Solicitar cambio de turno"
            onClose={() => setAskChange({ open:false, text:"" })}
            actions={
            <>
                <Button variant="ghost" onClick={() => setAskChange({ open:false, text:"" })}>Cerrar</Button>
                <Button onClick={submitAskChange}>Enviar solicitud</Button>
            </>
            }
        >
            <p className="muted text-sm mb-2">Contale al peluquero qué día/horario te gustaría cambiar.</p>
            <textarea
            value={askChange.text}
            onChange={e => setAskChange(v => ({ ...v, text: e.target.value }))}
            className="w-full min-h-[120px] rounded-xl bg-white/5 text-white border border-white/10 px-3 py-2"
            placeholder="Ej.: Hola, ¿puedo pasar mi turno del martes 16:00 al jueves 15:00?"
            />
        </Modal>

        {/* Admin: Ver solicitud */}
        <Modal
            open={viewReq.open}
            title="Solicitud de cambio"
            onClose={() => setViewReq({ open:false, slot: undefined, response:"" })}
            wide
            actions={
            <>
                <Button variant="ghost" onClick={() => setViewReq({ open:false, slot: undefined, response:"" })}>Cerrar</Button>
                <Button onClick={submitViewReq}>Guardar nota</Button>
            </>
            }
        >
            {viewReq.slot?.request ? (
            <div className="grid gap-2">
                <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                <p className="text-sm">
                    <span className="font-semibold">{viewReq.slot.request.fromName}</span>{" "}
                    <span className="muted">({new Date(viewReq.slot.request.date).toLocaleString()})</span>
                </p>
                <p className="mt-1">{viewReq.slot.request.text}</p>
                </div>
                <label className="grid gap-1">
                <span className="text-sm muted">Tu nota</span>
                <textarea
                    value={viewReq.response}
                    onChange={(e) => setViewReq(v => ({ ...v, response: e.target.value }))}
                    className="w-full min-h-[100px] rounded-xl bg-white/5 text-white border border-white/10 px-3 py-2"
                    placeholder="Ej.: Te confirmo si hay lugar el jueves 15:00. ¡Gracias!"
                />
                </label>
                <p className="text-xs muted">Tip: después de guardar, usá “Editar” para mover el turno si acordaste el cambio.</p>
            </div>
            ) : (
            <p className="muted">No hay solicitud en este turno.</p>
            )}
        </Modal>
        </section>
    );
    }
