import type { PetSpecies } from "@/src/generated/prisma/enums";

export const SPECIES_LABELS: Record<PetSpecies, string> = {
  DOG: "Dog",
  CAT: "Cat",
  BIRD: "Bird",
  EXOTIC: "Exotic",
};

/** Short, human-readable patient ID derived from the pet record id. */
export function formatPatientId(petId: string): string {
  return `PT-${petId.slice(0, 8).toUpperCase()}`;
}

export function formatAppointmentDate(date: Date): string {
  return new Intl.DateTimeFormat("en-BD", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function formatDateOnly(date: Date): string {
  return new Intl.DateTimeFormat("en-BD", { dateStyle: "medium" }).format(date);
}
