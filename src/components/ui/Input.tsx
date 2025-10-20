import type { InputHTMLAttributes } from "react";

type Props = InputHTMLAttributes<HTMLInputElement> & { label?: string; hint?: string; };

export default function Input({ label, hint, className="", ...props }: Props) {
    return (
        <label className="grid gap-1">
        {label && <span className="text-sm text-neutral-300">{label}</span>}
        <input
            {...props}
            className={`rounded-lg bg-white/5 border border-white/10 px-3 py-2 outline-none focus:ring-2 focus:ring-white/30 ${className}`}
        />
        {hint && <span className="text-xs text-neutral-400">{hint}</span>}
        </label>
    );
    }
