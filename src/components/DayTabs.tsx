type Props = { days: string[]; value: string; onChange: (day: string) => void; };

export default function DayTabs({ days, value, onChange }: Props) {
  return (
    <div className="flex gap-2 overflow-x-auto no-scrollbar py-1" role="tablist" aria-label="Seleccionar día">
      {days.map((d) => (
        <button
          key={d}
          role="tab"
          aria-selected={value === d}
          onClick={() => onChange(d)}
          className={`tab whitespace-nowrap ${value === d ? "tab-active" : ""}`}
        >
          {d}
        </button>
      ))}
    </div>
  );
}
