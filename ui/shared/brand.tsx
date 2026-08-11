import { GraduationCap } from "lucide-react";

interface BrandProps {
  inverse?: boolean;
}

export function Brand({ inverse = false }: BrandProps) {
  return (
    <div className="flex items-center gap-3">
      <GraduationCap
        aria-hidden="true"
        className={`size-10 ${inverse ? "text-on-brand" : "text-brand"}`}
        strokeWidth={2.5}
      />
      <span
        className={`font-display text-xl font-extrabold tracking-tight ${inverse ? "text-on-brand" : "text-foreground"}`}
      >
        ISEDUC
      </span>
    </div>
  );
}
