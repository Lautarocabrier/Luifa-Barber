import { useState, useRef, useEffect } from "react";

type Option = { label: string; value: string };
type Props = {
    name?: string;
    value: string;
    options: Option[];
    onChange: (val: string) => void;
    className?: string;
    };

    export default function Select({ name, value, options, onChange, className="" }: Props) {
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function onDocClick(e: MouseEvent) {
        if (!ref.current?.contains(e.target as Node)) setOpen(false);
        }
        document.addEventListener("mousedown", onDocClick);
        return () => document.removeEventListener("mousedown", onDocClick);
    }, []);

    const current = options.find(o => o.value === value)?.label ?? "";

    return (
        <div ref={ref} className={`relative ${className}`}>
        {/* hidden input para enviar en form */}
        {name && <input type="hidden" name={name} value={value} />}
        <button
            type="button"
            onClick={() => setOpen(v => !v)}
            className="w-full rounded-xl bg-white/5 text-white border border-white/10 px-3 py-2
                    flex items-center justify-between focus:outline-none focus:ring-2 focus:ring-brand-500/40"
        >
            <span>{current}</span>
            <svg className={`size-4 opacity-70 transition ${open ? "rotate-180" : ""}`} viewBox="0 0 20 20" fill="currentColor">
            <path d="M5.25 7.5L10 12.25L14.75 7.5" />
            </svg>
        </button>

        {open && (
            <div className="absolute z-20 mt-2 w-full rounded-xl border border-white/10 bg-[rgb(24,24,27)] shadow-2xl">
            <ul className="max-h-56 overflow-y-auto py-1">
                {options.map(opt => (
                <li key={opt.value}>
                    <button
                    type="button"
                    onClick={() => { onChange(opt.value); setOpen(false); }}
                    className={`w-full text-left px-3 py-2 hover:bg-white/10 ${opt.value===value ? "bg-white/10" : ""}`}
                    >
                    {opt.label}
                    </button>
                </li>
                ))}
            </ul>
            </div>
        )}
        </div>
    );
    }
