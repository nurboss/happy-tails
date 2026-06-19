"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Plus, Trash2 } from "lucide-react";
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
import {
  medicalRecordSchema,
  type MedicalRecordInput,
} from "@/lib/validations/medical-record";

type ClinicalMedicine = { id: string; name: string; quantity: number };

type TreatmentFormProps = {
  appointmentId: string;
  medicines: ClinicalMedicine[];
  defaults?: Partial<MedicalRecordInput>;
};

export function TreatmentForm({
  appointmentId,
  medicines,
  defaults,
}: TreatmentFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  const form = useForm<MedicalRecordInput>({
    resolver: zodResolver(medicalRecordSchema),
    defaultValues: {
      appointmentId,
      weight: defaults?.weight,
      temperature: defaults?.temperature,
      diagnosis: defaults?.diagnosis ?? "",
      clinicalNotes: defaults?.clinicalNotes ?? "",
      prescriptions: defaults?.prescriptions ?? [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "prescriptions",
  });

  async function onSubmit(values: MedicalRecordInput) {
    setError(null);
    const res = await fetch("/api/medical-records", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Failed to save");
      return;
    }
    router.push("/doctor");
    router.refresh();
  }

  const { register, handleSubmit, setValue, formState: { errors, isSubmitting } } = form;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="weight">Weight (kg)</Label>
          <Input id="weight" type="number" step="0.1" {...register("weight")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="temperature">Temperature (°C)</Label>
          <Input id="temperature" type="number" step="0.1" {...register("temperature")} />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="diagnosis">Diagnosis</Label>
        <Input id="diagnosis" {...register("diagnosis")} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="clinicalNotes">Clinical notes</Label>
        <Textarea id="clinicalNotes" rows={4} {...register("clinicalNotes")} />
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label>Prescriptions</Label>
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="gap-1"
            onClick={() => append({ inventoryId: "", dosage: "", quantity: 1 })}
          >
            <Plus className="size-3" /> Add
          </Button>
        </div>
        {fields.map((field, index) => (
          <div key={field.id} className="grid gap-2 rounded-lg border border-border p-3 sm:grid-cols-4">
            <Select
              value={form.watch(`prescriptions.${index}.inventoryId`)}
              onValueChange={(v) => setValue(`prescriptions.${index}.inventoryId`, v)}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Medicine" />
              </SelectTrigger>
              <SelectContent>
                {medicines.map((m) => (
                  <SelectItem key={m.id} value={m.id}>
                    {m.name} ({m.quantity})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input placeholder="Dosage" {...register(`prescriptions.${index}.dosage`)} />
            <Input type="number" min={1} {...register(`prescriptions.${index}.quantity`)} />
            <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}>
              <Trash2 className="size-4 text-destructive" />
            </Button>
          </div>
        ))}
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}
      {errors.appointmentId && <p className="text-sm text-destructive">{errors.appointmentId.message}</p>}

      <Button type="submit" disabled={isSubmitting} className="gap-2">
        {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : null}
        Save & complete treatment
      </Button>
    </form>
  );
}
