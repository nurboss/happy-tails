import { formatPatientId } from "@/lib/patients";
import { cn } from "@/lib/utils";

type PatientIdProps = {
  id: string;
  className?: string;
  showLabel?: boolean;
};

export function PatientId({ id, className, showLabel = true }: PatientIdProps) {
  return (
    <span className={cn("font-mono text-xs text-muted-foreground", className)}>
      {showLabel ? "Patient ID: " : null}
      {formatPatientId(id)}
    </span>
  );
}
