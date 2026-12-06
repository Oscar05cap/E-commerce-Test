import { Flame } from "lucide-react";

const SPICE_LABELS: Record<number, string> = {
  1: "Suave",
  2: "Medio-bajo",
  3: "Medio",
  4: "Alto",
  5: "Muy picante",
};

export function SpiceMeter({
  level,
  showLabel = true,
}: {
  level: number;
  showLabel?: boolean;
}) {
  return (
    <div
      className="inline-flex items-center gap-1.5"
      title={`Nivel de picor ${level} de 5 (${SPICE_LABELS[level] || "Medio"})`}
    >
      <div className="flex items-center gap-0.5" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((n) => (
          <Flame
            key={n}
            className={`w-3.5 h-3.5 ${
              n <= level
                ? "text-[#B83B24] fill-[#B83B24]"
                : "text-[#D5C8B8]"
            }`}
          />
        ))}
      </div>
      {showLabel && (
        <span className="text-xs font-medium text-[#5C5047] tabular-nums">
          {level}/5 · {SPICE_LABELS[level] || "Medio"}
        </span>
      )}
    </div>
  );
}
