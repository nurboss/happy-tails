const BD_OFFSET = "+06:00";
const SLOT_MINUTES = 30;

type ClinicHours = {
  openHour: number;
  closeHour: number;
};

/** Sat–Thu 9–20, Fri 15–20 (Bangladesh week) */
export function getClinicHours(dateStr: string): ClinicHours | null {
  const date = new Date(`${dateStr}T12:00:00${BD_OFFSET}`);
  if (Number.isNaN(date.getTime())) return null;

  const weekday = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Dhaka",
    weekday: "long",
  }).format(date);

  if (weekday === "Friday") return { openHour: 15, closeHour: 20 };
  return { openHour: 9, closeHour: 20 };
}

export function generateTimeSlots(dateStr: string): string[] {
  const hours = getClinicHours(dateStr);
  if (!hours) return [];

  const slots: string[] = [];
  for (let hour = hours.openHour; hour < hours.closeHour; hour++) {
    for (const minute of [0, 30]) {
      if (hour === hours.closeHour - 1 && minute === 30) continue;
      slots.push(
        `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`
      );
    }
  }
  return slots;
}

export function toScheduledAt(dateStr: string, timeStr: string): Date {
  return new Date(`${dateStr}T${timeStr}:00${BD_OFFSET}`);
}

export function isSlotInPast(dateStr: string, timeStr: string): boolean {
  const slot = toScheduledAt(dateStr, timeStr);
  return slot.getTime() <= Date.now();
}

export function filterAvailableSlots(
  dateStr: string,
  allSlots: string[],
  bookedTimes: Set<string>
): string[] {
  return allSlots.filter((time) => {
    if (bookedTimes.has(time)) return false;
    if (isSlotInPast(dateStr, time)) return false;
    return true;
  });
}

export function formatSlotLabel(time: string): string {
  const [hourStr, minute] = time.split(":");
  const hour = Number(hourStr);
  const period = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 || 12;
  return `${displayHour}:${minute} ${period}`;
}

export function getTodayInDhaka(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(
    new Date()
  );
}

export function slotIsBooked(
  scheduledAt: Date,
  dateStr: string,
  timeStr: string
): boolean {
  return scheduledAt.getTime() === toScheduledAt(dateStr, timeStr).getTime();
}
