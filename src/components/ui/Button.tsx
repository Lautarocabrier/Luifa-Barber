import type { ButtonHTMLAttributes } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: "primary" | "ghost" | "danger";
    full?: boolean;
    loading?: boolean;
    };

    export default function Button({ variant="primary", full=false, loading=false, className="", children, ...props }: Props) {
    const styles =
        variant === "primary"
        ? "bg-gradient-to-r from-brand-500 to-brand-300 text-black hover:from-brand-400 hover:to-brand-200"
        : variant === "danger"
        ? "bg-red-500 text-white hover:bg-red-600"
        : "bg-white/10 text-white hover:bg-white/20";
    return (
        <button
        {...props}
        className={`px-4 py-2 rounded-xl text-sm font-semibold transition disabled:opacity-60 disabled:cursor-not-allowed ${styles} ${full ? "w-full" : ""} ${className}`}
        >
        {loading ? "..." : children}
        </button>
    );
    }
