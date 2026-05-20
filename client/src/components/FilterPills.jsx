const FILTERS = [
  { value: "all",          label: "All Movies"   },
  { value: "now-showing",  label: "Now Showing"  },
  { value: "coming-soon",  label: "Coming Soon"  },
];

export default function FilterPills({ active, onChange }) {
  return (
    <div className="cv-filters">
      {FILTERS.map((f) => (
        <button
          key={f.value}
          className={`cv-pill${active === f.value ? " active" : ""}`}
          onClick={() => onChange(f.value)}
        >
          {f.label}
        </button>
      ))}
    </div>
  );
}