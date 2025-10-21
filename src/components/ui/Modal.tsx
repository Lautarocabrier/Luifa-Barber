// src/components/ui/Modal.tsx
import type { ReactNode } from "react";
import { useEffect } from "react";

type Props = {
    open: boolean;
    title?: string;
    children?: ReactNode;
    onClose: () => void;
    actions?: ReactNode; // Botones al pie
    wide?: boolean;
    };

    export default function Modal({ open, title, children, onClose, actions, wide }: Props) {
    useEffect(() => {
        function onKey(e: KeyboardEvent) {
        if (e.key === "Escape") onClose();
        }
        if (open) document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [open, onClose]);

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 p-3">
        <div className={`w-full ${wide ? "max-w-2xl" : "max-w-md"} rounded-2xl bg-[rgb(24,24,27)] border border-white/10 shadow-2xl`}>
            {title && <div className="px-4 py-3 border-b border-white/10 font-semibold">{title}</div>}
            <div className="p-4">{children}</div>
            {actions && <div className="px-4 py-3 border-t border-white/10 flex justify-end gap-2">{actions}</div>}
        </div>
        </div>
    );
    }
