export type Role = "client" | "admin";

export type User = {
  id: string;
  name: string;        // para login
  email: string;
  pass: string;        // DEMO (localStorage)
  role: Role;
};

export type ChangeRequest = {
  text: string;
  fromName: string;
  fromEmail: string;
  date: number; // epoch ms
  adminNote?: string;  // respuesta rápida del admin
};

export type Slot = {
  id: string;          // "Lun-10:00"
  day: string;         // "Lun" | "Mar" ...
  time: string;        // "10:00"
  duration: number;    // minutos
  weekId: string;      // p.ej. "2025-W43"
    taken: boolean;
  by?: string;         // email
  byName?: string;     // nombre (solo admin lo ve)
  request?: ChangeRequest; // solicitud de cambio
};
