"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BRAND } from "@/lib/brand";
import { formatSlotLabel, getTodayInDhaka } from "@/lib/appointments/slots";
import {
  bookingSchema,
  ownerStepFields,
  petStepFields,
  scheduleStepFields,
  type BookingFormValues,
} from "@/lib/validations/appointment";
import { cn } from "@/lib/utils";

export type DoctorOption = {
  id: string;
  name: string;
};

const STEPS = [
  { id: 1, title: "Owner details" },
  { id: 2, title: "Pet information" },
  { id: 3, title: "Schedule visit" },
] as const;

const SPECIES_OPTIONS = [
  { value: "DOG", label: "Dog" },
  { value: "CAT", label: "Cat" },
  { value: "BIRD", label: "Bird" },
  { value: "EXOTIC", label: "Exotic" },
] as const;

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-sm text-destructive">{message}</p>;
}

type BookingWizardProps = {
  doctors: DoctorOption[];
};

export function BookingWizard({ doctors }: BookingWizardProps) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [slots, setSlots] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const form = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      ownerName: "",
      ownerEmail: "",
      ownerPhone: "",
      petName: "",
      petSpecies: undefined,
      petBreed: "",
      petAge: "",
      doctorId: "",
      appointmentDate: "",
      appointmentTime: "",
      reason: "",
    },
    mode: "onTouched",
  });

  const doctorId = form.watch("doctorId");
  const appointmentDate = form.watch("appointmentDate");

  useEffect(() => {
    if (!doctorId || !appointmentDate) {
      setSlots([]);
      return;
    }

    const controller = new AbortController();
    setLoadingSlots(true);
    form.setValue("appointmentTime", "");

    fetch(
      `/api/appointments/slots?doctorId=${encodeURIComponent(doctorId)}&date=${encodeURIComponent(appointmentDate)}`,
      { signal: controller.signal }
    )
      .then((res) => res.json())
      .then((data: { slots?: string[] }) => setSlots(data.slots ?? []))
      .catch((error) => {
        if (error.name !== "AbortError") setSlots([]);
      })
      .finally(() => setLoadingSlots(false));

    return () => controller.abort();
  }, [doctorId, appointmentDate, form]);

  async function goNext() {
    const fields =
      step === 1 ? ownerStepFields : step === 2 ? petStepFields : scheduleStepFields;
    const valid = await form.trigger([...fields]);
    if (valid) setStep((current) => Math.min(current + 1, 3));
  }

  function goBack() {
    setSubmitError(null);
    setStep((current) => Math.max(current - 1, 1));
  }

  async function onSubmit(values: BookingFormValues) {
    setSubmitting(true);
    setSubmitError(null);

    try {
      const response = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const data = await response.json();

      if (!response.ok) {
        const msg = data.error ?? "Booking failed. Please try again.";
        setSubmitError(msg);
        toast.error(msg);
        return;
      }

      toast.success("Appointment booked successfully!");
      router.push(`/appointments/book/success?id=${data.appointment.id}`);
    } catch {
      const msg = "Network error. Please check your connection and try again.";
      setSubmitError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  }

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = form;

  const progress = ((step - 1) / (STEPS.length - 1)) * 100;

  return (
    <div className="bg-muted/30">
      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="mb-8">
          <p className="text-sm font-medium text-accent">Appointment booking</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            Book a clinic visit
          </h1>
          <p className="mt-2 text-muted-foreground">
            Fill in the details below — we&apos;ll confirm your slot at{" "}
            {BRAND.name}, Chattogram.
          </p>
        </div>

        <div className="mb-6">
          <div className="mb-3 flex justify-between text-xs text-muted-foreground">
            <span>
              Step {step} of {STEPS.length}
            </span>
            <span>{STEPS[step - 1].title}</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-border">
            <div
              className="h-full rounded-full bg-primary transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="mt-4 flex justify-between gap-2">
            {STEPS.map((item) => (
              <span
                key={item.id}
                className={cn(
                  "text-xs sm:text-sm",
                  step === item.id
                    ? "font-semibold text-foreground"
                    : step > item.id
                      ? "text-accent"
                      : "text-muted-foreground"
                )}
              >
                {item.title}
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-border/60 bg-card p-6 shadow-sm sm:p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {step === 1 && (
              <div className="space-y-4">
                <h2 className="text-lg font-semibold">Owner details</h2>
                <div className="space-y-2">
                  <Label htmlFor="ownerName">Full name *</Label>
                  <Input
                    id="ownerName"
                    {...register("ownerName")}
                    aria-invalid={!!errors.ownerName}
                    placeholder="Your full name"
                  />
                  <FieldError message={errors.ownerName?.message} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ownerEmail">Email *</Label>
                  <Input
                    id="ownerEmail"
                    type="email"
                    {...register("ownerEmail")}
                    aria-invalid={!!errors.ownerEmail}
                    placeholder="you@email.com"
                  />
                  <FieldError message={errors.ownerEmail?.message} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ownerPhone">Phone *</Label>
                  <Input
                    id="ownerPhone"
                    type="tel"
                    {...register("ownerPhone")}
                    aria-invalid={!!errors.ownerPhone}
                    placeholder="+880 1XXX XXXXXX"
                  />
                  <FieldError message={errors.ownerPhone?.message} />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <h2 className="text-lg font-semibold">Pet information</h2>
                <div className="space-y-2">
                  <Label htmlFor="petName">Pet name *</Label>
                  <Input
                    id="petName"
                    {...register("petName")}
                    aria-invalid={!!errors.petName}
                    placeholder="e.g. Bruno"
                  />
                  <FieldError message={errors.petName?.message} />
                </div>
                <div className="space-y-2">
                  <Label>Species *</Label>
                  <Select
                    value={watch("petSpecies")}
                    onValueChange={(value) =>
                      setValue("petSpecies", value as BookingFormValues["petSpecies"], {
                        shouldValidate: true,
                      })
                    }
                  >
                    <SelectTrigger className="w-full" aria-invalid={!!errors.petSpecies}>
                      <SelectValue placeholder="Select species" />
                    </SelectTrigger>
                    <SelectContent>
                      {SPECIES_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FieldError message={errors.petSpecies?.message} />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="petBreed">Breed</Label>
                    <Input
                      id="petBreed"
                      {...register("petBreed")}
                      placeholder="Optional"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="petAge">Age (years)</Label>
                    <Input
                      id="petAge"
                      type="number"
                      min={0}
                      max={50}
                      {...register("petAge")}
                      aria-invalid={!!errors.petAge}
                      placeholder="Optional"
                    />
                    <FieldError message={errors.petAge?.message} />
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <h2 className="text-lg font-semibold">Schedule visit</h2>

                {doctors.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">
                    No doctors are available for booking right now. Please call{" "}
                    <a href={BRAND.phoneHref} className="text-foreground underline">
                      {BRAND.phone}
                    </a>
                    .
                  </p>
                ) : (
                  <>
                    <div className="space-y-2">
                      <Label>Preferred doctor *</Label>
                      <Select
                        value={watch("doctorId")}
                        onValueChange={(value) =>
                          setValue("doctorId", value, { shouldValidate: true })
                        }
                      >
                        <SelectTrigger className="w-full" aria-invalid={!!errors.doctorId}>
                          <SelectValue placeholder="Select a doctor" />
                        </SelectTrigger>
                        <SelectContent>
                          {doctors.map((doctor) => (
                            <SelectItem key={doctor.id} value={doctor.id}>
                              {doctor.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FieldError message={errors.doctorId?.message} />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="appointmentDate">Date *</Label>
                      <Input
                        id="appointmentDate"
                        type="date"
                        min={getTodayInDhaka()}
                        {...register("appointmentDate")}
                        aria-invalid={!!errors.appointmentDate}
                      />
                      <FieldError message={errors.appointmentDate?.message} />
                    </div>

                    <div className="space-y-2">
                      <Label>Time slot *</Label>
                      {loadingSlots ? (
                        <p className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Loader2 className="size-4 animate-spin" />
                          Loading available slots…
                        </p>
                      ) : !doctorId || !appointmentDate ? (
                        <p className="text-sm text-muted-foreground">
                          Select a doctor and date to see available times.
                        </p>
                      ) : slots.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                          No slots available for this date. Try another day.
                        </p>
                      ) : (
                        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                          {slots.map((slot) => (
                            <button
                              key={slot}
                              type="button"
                              onClick={() =>
                                setValue("appointmentTime", slot, { shouldValidate: true })
                              }
                              className={cn(
                                "rounded-md border px-2 py-2 text-sm transition-colors",
                                watch("appointmentTime") === slot
                                  ? "border-primary bg-primary text-primary-foreground"
                                  : "border-border hover:border-primary/50"
                              )}
                            >
                              {formatSlotLabel(slot)}
                            </button>
                          ))}
                        </div>
                      )}
                      <FieldError message={errors.appointmentTime?.message} />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="reason">Reason for visit</Label>
                      <Textarea
                        id="reason"
                        {...register("reason")}
                        placeholder="e.g. Annual checkup, vaccination, not eating well…"
                        rows={3}
                      />
                    </div>
                  </>
                )}
              </div>
            )}

            {submitError && (
              <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                {submitError}
              </p>
            )}

            <div className="flex flex-wrap justify-between gap-3 pt-2">
              {step > 1 ? (
                <Button type="button" variant="outline" onClick={goBack} className="gap-2">
                  <ArrowLeft className="size-4" />
                  Back
                </Button>
              ) : (
                <div />
              )}

              {step < 3 ? (
                <Button type="button" onClick={goNext} className="gap-2">
                  Next
                  <ArrowRight className="size-4" />
                </Button>
              ) : (
                <Button
                  type="submit"
                  disabled={submitting || doctors.length === 0}
                  className="gap-2"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Booking…
                    </>
                  ) : (
                    <>
                      <CalendarDays className="size-4" />
                      Confirm booking
                    </>
                  )}
                </Button>
              )}
            </div>
          </form>
        </div>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          For emergencies, call{" "}
          <a href={BRAND.phoneHref} className="font-medium text-foreground underline">
            {BRAND.phone}
          </a>
        </p>
      </div>
    </div>
  );
}
