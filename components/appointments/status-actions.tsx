"use client";

import { useRouter } from "next/navigation";
import type { AppointmentStatus } from "@/src/generated/prisma/enums";
import { STATUS_LABELS } from "@/lib/auth/appointments";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type StatusActionsProps = {
  appointmentId: string;
  currentStatus: AppointmentStatus;
  allowed: AppointmentStatus[];
};

export function AppointmentStatusActions({
  appointmentId,
  currentStatus,
  allowed,
}: StatusActionsProps) {
  const router = useRouter();

  async function updateStatus(status: AppointmentStatus) {
    const res = await fetch(`/api/appointments/${appointmentId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) router.refresh();
  }

  if (allowed.length === 0) {
    return (
      <span className="text-xs text-muted-foreground">{STATUS_LABELS[currentStatus]}</span>
    );
  }

  return (
    <div className="flex flex-wrap gap-1">
      {allowed.map((status) => (
        <Button
          key={status}
          size="xs"
          variant={status === "CANCELLED" ? "destructive" : "outline"}
          className={cn(status === "CANCELLED" && "text-destructive")}
          onClick={() => updateStatus(status)}
        >
          → {STATUS_LABELS[status]}
        </Button>
      ))}
    </div>
  );
}
