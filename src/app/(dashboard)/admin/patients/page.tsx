import { requireUser } from "@/lib/auth/session";
import prisma from "@/lib/prisma";
import { PatientListTable } from "@/components/patients/patient-list-table";
import { Button } from "@/components/ui/button";

type AdminPatientsPageProps = {
  searchParams: Promise<{ q?: string; species?: string }>;
};

export default async function AdminPatientsPage({ searchParams }: AdminPatientsPageProps) {
  await requireUser(["ADMIN"]);
  const { q, species } = await searchParams;
  const query = q?.trim();

  const patients = await prisma.pet.findMany({
    where: {
      ...(query
        ? {
            OR: [
              { name: { contains: query, mode: "insensitive" } },
              { breed: { contains: query, mode: "insensitive" } },
              { id: { contains: query, mode: "insensitive" } },
              { owner: { name: { contains: query, mode: "insensitive" } } },
              { owner: { phone: { contains: query } } },
            ],
          }
        : {}),
      ...(species && species !== "all" ? { species: species as never } : {}),
    },
    include: {
      owner: { select: { name: true, phone: true } },
      _count: { select: { appointments: true, medicalRecords: true } },
    },
    orderBy: { updatedAt: "desc" },
    take: 100,
  });

  return (
    <div>
      <h1 className="text-2xl font-bold">Patients</h1>
      <p className="mt-1 text-muted-foreground">
        All registered patients — search by name, owner, phone, or patient ID.
      </p>

      <form className="mt-6 flex flex-col gap-3 sm:flex-row" action="/admin/patients">
        <input
          name="q"
          defaultValue={query}
          placeholder="Search patients…"
          className="h-9 min-w-[200px] flex-1 rounded-md border border-input bg-transparent px-3 text-sm"
        />
        <select
          name="species"
          defaultValue={species ?? "all"}
          className="h-9 rounded-md border border-input bg-transparent px-3 text-sm"
        >
          <option value="all">All species</option>
          <option value="DOG">Dog</option>
          <option value="CAT">Cat</option>
          <option value="BIRD">Bird</option>
          <option value="EXOTIC">Exotic</option>
        </select>
        <Button type="submit" variant="secondary">
          Filter
        </Button>
      </form>

      <div className="mt-6">
        <PatientListTable
          patients={patients}
          detailHref={(id) => `/admin/patients/${id}`}
        />
      </div>
    </div>
  );
}
