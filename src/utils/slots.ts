import type { Slot, User, ChangeRequest } from "../types";

export const DAYS = ["Lun","Mar","Mié","Jue","Vie","Sáb"]; // Dom cerrado
export const HOURS = ["10:00","11:00","12:00","15:00","16:00","17:00","18:00"];
const DEFAULT_DURATION = 30;

export function getWeekId(d = new Date()): string {
    const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    const dayNum = date.getUTCDay() || 7;
    date.setUTCDate(date.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
    const weekNo = Math.ceil((((date as any) - (yearStart as any)) / 86400000 + 1) / 7);
    return `${date.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
    }

    export function assignSlot(slots: Slot[], slotId: string, name: string, email: string): Slot[] {
  // Admin asigna directo; no aplicamos la regla de 1 por semana
    const next = slots.map(s => s.id === slotId ? { ...s, taken: true, by: email.toLowerCase(), byName: name.trim() } : s);
    return next;
}
    export function baseWeek(weekId = getWeekId()): Slot[] {
    const out: Slot[] = [];
    for (const d of DAYS) for (const h of HOURS)
        out.push({ id:`${d}-${h}`, day:d, time:h, duration:DEFAULT_DURATION, weekId, taken:false });
    return out;
    }

    export function loadSlots(): Slot[] {
    const saved = JSON.parse(localStorage.getItem("slots") ?? "null") as Slot[] | null;
    const currentWeek = getWeekId();
    if (!saved?.length || saved[0].weekId !== currentWeek) return baseWeek(currentWeek);
    return saved.map((s) => ({
        ...s,
        duration: s.duration ?? DEFAULT_DURATION,
        weekId: s.weekId ?? currentWeek,
    }));
    }

    export function saveSlots(slots: Slot[]) {
    localStorage.setItem("slots", JSON.stringify(slots));
    }

    export function userHasTurnThisWeek(slots: Slot[], user: User): boolean {
    const wk = getWeekId();
    return slots.some(s => s.weekId === wk && s.taken && s.by === user.email);
    }

    export function reserve(slots: Slot[], slotId: string, user: User): Slot[] {
    if (userHasTurnThisWeek(slots, user)) return slots;
    return slots.map(s => s.id === slotId ? { ...s, taken:true, by:user.email, byName:user.name } : s);
    }

    export function free(slots: Slot[], slotId: string): Slot[] {
    return slots.map(s => s.id === slotId ? { ...s, taken:false, by:undefined, byName:undefined, request: undefined } : s);
    }

    export function remove(slots: Slot[], slotId: string): Slot[] {
    return slots.filter(s => s.id !== slotId);
    }

    export function addSlot(slots: Slot[], day: string, time: string, duration: number): Slot[] {
    const weekId = getWeekId();
    const id = `${day}-${time}`;
    if (slots.some(s => s.id === id)) return slots;
    const next = [...slots, { id, day, time, duration, weekId, taken:false }];
    const toMin = (t:string)=>{const [H,M]=t.split(":").map(Number);return H*60+M;};
    return next.sort((a,b)=>(DAYS.indexOf(a.day)-DAYS.indexOf(b.day))||(toMin(a.time)-toMin(b.time)));
    }

    export function editSlot(slots: Slot[], oldId: string, newTime: string, newDuration: number): Slot[] {
    const idx = slots.findIndex(s => s.id === oldId);
    if (idx < 0) return slots;
    const s = slots[idx];
    const newId = `${s.day}-${newTime}`;
    const updated: Slot = { ...s, id: newId, time: newTime, duration: newDuration };
    const next = [...slots]; next[idx] = updated;
    const toMin = (t:string)=>{const [H,M]=t.split(":").map(Number);return H*60+M;};
    return next.sort((a,b)=>(DAYS.indexOf(a.day)-DAYS.indexOf(b.day))||(toMin(a.time)-toMin(b.time)));
    }

    /** Solicitar cambio (cliente) */
    export function setChangeRequest(slots: Slot[], slotId: string, req: ChangeRequest): Slot[] {
    return slots.map(s => s.id === slotId ? { ...s, request: req } : s);
    }

    /** Quitar/actualizar nota del admin en la solicitud */
    export function resolveChangeRequest(slots: Slot[], slotId: string, adminNote?: string): Slot[] {
    return slots.map(s => s.id === slotId ? { ...s, request: adminNote ? { ...(s.request as ChangeRequest), adminNote } : undefined } : s);
    }
