type Props = { days: string[]; value: string; onChange: (day: string) => void; };

export default function DayTabs({ days, value, onChange }: Props) {
  return (
    <div className="sticky top-14 z-10 bg-[rgb(var(--bg))]/95 backdrop-blur border-b border-white/10 py-2">
      <div className="flex gap-2 overflow-x-auto no-scrollbar container-page px-0">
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
    </div>
  );
}
