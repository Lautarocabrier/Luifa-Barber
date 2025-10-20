export type Role = "client" | "admin";

export type User = {
    id: string;
    name: string;        // se usará para login
    email: string;
    pass: string;        // ⚠️ DEMO: guardado en localStorage (no seguro en prod)
    role: Role;
    };

    export type Slot = {
    id: string;          // "Lun-10:00"
    day: string;         // "Lun" | "Mar" ...
    time: string;        // "10:00"
    duration: number;    // minutos
    weekId: string;      // p.ej. "2025-W43"
    taken: boolean;
    by?: string;         // email
    byName?: string;     // nombre (visible solo a admin)
    };
