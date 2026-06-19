import type { AppointmentStatus } from "@/src/generated/prisma/enums";
import type { UserRole } from "@/src/generated/prisma/enums";

const TRANSITIONS: Record<UserRole, Partial<Record<AppointmentStatus, AppointmentStatus[]>>> = {
  ADMIN: {
    PENDING: ["CONFIRMED", "CANCELLED"],
    CONFIRMED: ["CHECKED_IN", "CANCELLED"],
    CHECKED_IN: ["IN_TREATMENT", "CANCELLED"],
    IN_TREATMENT: ["COMPLETED", "CANCELLED"],
    COMPLETED: [],
    CANCELLED: [],
  },
  SALES: {
    PENDING: ["CONFIRMED", "CANCELLED"],
    CONFIRMED: ["CHECKED_IN", "CANCELLED"],
    CHECKED_IN: [],
    IN_TREATMENT: [],
    COMPLETED: [],
    CANCELLED: [],
  },
  DOCTOR: {
    PENDING: [],
    CONFIRMED: [],
    CHECKED_IN: ["IN_TREATMENT"],
    IN_TREATMENT: ["COMPLETED"],
    COMPLETED: [],
    CANCELLED: [],
  },
  CUSTOMER: {
    PENDING: ["CANCELLED"],
    CONFIRMED: ["CANCELLED"],
    CHECKED_IN: [],
    IN_TREATMENT: [],
    COMPLETED: [],
    CANCELLED: [],
  },
};

export function canTransition(
  role: UserRole,
  from: AppointmentStatus,
  to: AppointmentStatus
): boolean {
  return TRANSITIONS[role][from]?.includes(to) ?? false;
}

export function getAllowedTransitions(
  role: UserRole,
  from: AppointmentStatus
): AppointmentStatus[] {
  return TRANSITIONS[role][from] ?? [];
}

export const STATUS_LABELS: Record<AppointmentStatus, string> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  CHECKED_IN: "Checked in",
  IN_TREATMENT: "In treatment",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};
