import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import prisma from "@/lib/prisma";
import { Button } from "@/components/ui/button";

type CustomerPrescriptionsPageProps = {
  searchParams: Promise<{ q?: string }>;
};

export default async function CustomerPrescriptionsPage({
  searchParams,
}: CustomerPrescriptionsPageProps) {
  const user = await requireUser(["CUSTOMER"]);
  const { q } = await searchParams;
  const query = q?.trim();

  const records = await prisma.medicalRecord.findMany({
    where: {
      pet: { ownerId: user.id },
      ...(query
        ? {
            OR: [
              { pet: { name: { contains: query, mode: "insensitive" } } },
              { diagnosis: { contains: query, mode: "insensitive" } },
              { doctor: { name: { contains: query, mode: "insensitive" } } },
              {
                prescriptionItems: {
                  some: { inventory: { name: { contains: query, mode: "insensitive" } } },
                },
              },
            ],
          }
        : {}),
    },
    include: {
      pet: { select: { id: true, name: true } },
      doctor: { select: { name: true } },
      prescriptionItems: {
        include: { inventory: { select: { name: true } } },
      },
      appointment: { select: { scheduledAt: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <h1 className="text-2xl font-bold">Prescriptions & records</h1>
      <p className="mt-1 text-muted-foreground">Past medical certificates and prescriptions.</p>

      <form className="mt-6 flex gap-2" action="/customer/prescriptions">
        <input
          name="q"
          defaultValue={query}
          placeholder="Search pet, diagnosis, or medicine…"
          className="h-9 flex-1 rounded-md border border-input bg-transparent px-3 text-sm"
        />
        <Button type="submit" variant="secondary">
          Search
        </Button>
      </form>

      {records.length === 0 ? (
        <p className="mt-8 text-muted-foreground">No medical records found.</p>
      ) : (
        <ul className="mt-8 space-y-4">
          {records.map((record) => (
            <li key={record.id} className="rounded-xl border border-border/60 bg-card p-5">
              <div className="flex flex-wrap justify-between gap-2">
                <h2 className="font-semibold">
                  <Link href={`/customer/pets/${record.pet.id}`} className="hover:underline">
                    {record.pet.name}
                  </Link>
                </h2>
                <span className="text-sm text-muted-foreground">Dr. {record.doctor.name}</span>
              </div>
              {record.diagnosis && (
                <p className="mt-2 text-sm">
                  <span className="font-medium">Diagnosis:</span> {record.diagnosis}
                </p>
              )}
              {record.prescriptionItems.length > 0 && (
                <ul className="mt-3 text-sm text-muted-foreground">
                  {record.prescriptionItems.map((item) => (
                    <li key={item.id}>
                      {item.inventory.name} — {item.dosage}, qty {item.quantity}
                    </li>
                  ))}
                </ul>
              )}
              <p className="mt-2 text-xs text-muted-foreground">
                {new Intl.DateTimeFormat("en-BD", { dateStyle: "medium" }).format(
                  record.appointment.scheduledAt
                )}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
