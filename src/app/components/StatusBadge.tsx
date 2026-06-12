interface StatusBadgeProps {
  value: string | null;
}

export function StatusBadge({ value }: StatusBadgeProps) {
  if (value === "OK" || value === "Yes") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5" style={{ backgroundColor: "#f0fdf4", color: "#15803d", fontSize: "0.75rem", fontWeight: 600 }}>
        <span className="w-1.5 h-1.5 rounded-full bg-green-500 flex-shrink-0" />
        {value}
      </span>
    );
  }
  if (value === "KO" || value === "No") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5" style={{ backgroundColor: "#fef2f2", color: "#dc2626", fontSize: "0.75rem", fontWeight: 600 }}>
        <span className="w-1.5 h-1.5 rounded-full bg-red-500 flex-shrink-0" />
        {value}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5" style={{ backgroundColor: "#f9fafb", color: "#9ca3af", fontSize: "0.75rem", fontWeight: 500 }}>
      <span className="w-1.5 h-1.5 rounded-full bg-gray-300 flex-shrink-0" />
      —
    </span>
  );
}
