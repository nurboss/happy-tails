import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import prisma from "@/lib/prisma";
import { PatientId } from "@/components/patients/patient-id";
import { SPECIES_LABELS } from "@/lib/patients";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

type CustomerPetsPageProps = {
  searchParams: Promise<{ q?: string; species?: string }>;
};

export default async function CustomerPetsPage({ searchParams }: CustomerPetsPageProps) {
  const user = await requireUser(["CUSTOMER"]);
  const { q, species } = await searchParams;
  const query = q?.trim();

  const pets = await prisma.pet.findMany({
    where: {
      ownerId: user.id,
      ...(query
        ? {
            OR: [
              { name: { contains: query, mode: "insensitive" } },
              { breed: { contains: query, mode: "insensitive" } },
            ],
          }
        : {}),
      ...(species && species !== "all" ? { species: species as never } : {}),
    },
    include: {
      _count: { select: { appointments: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <h1 className="text-2xl font-bold">My pets</h1>
      <p className="mt-1 text-muted-foreground">Pets registered under your account.</p>

      <form className="mt-6 flex flex-col gap-3 sm:flex-row" action="/customer/pets">
        <input
          name="q"
          defaultValue={query}
          placeholder="Search by name or breed…"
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

      {pets.length === 0 ? (
        <p className="mt-8 text-muted-foreground">No pets found.</p>
      ) : (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2">
          {pets.map((pet) => (
            <li key={pet.id} className="rounded-xl border border-border/60 bg-card p-5">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="font-semibold">
                    <Link href={`/customer/pets/${pet.id}`} className="hover:underline">
                      {pet.name}
                    </Link>
                  </h2>
                  <PatientId id={pet.id} className="mt-1" />
                </div>
                <Badge variant="secondary">{SPECIES_LABELS[pet.species]}</Badge>
              </div>
              <dl className="mt-3 space-y-1 text-sm text-muted-foreground">
                {pet.breed && <div>Breed: {pet.breed}</div>}
                {pet.age != null && <div>Age: {pet.age} years</div>}
                {pet.weight != null && <div>Weight: {pet.weight.toString()} kg</div>}
                <div>
                  {pet._count.appointments} visit{pet._count.appointments !== 1 ? "s" : ""}
                </div>
              </dl>
              <Button variant="outline" size="sm" className="mt-4" asChild>
                <Link href={`/customer/pets/${pet.id}`}>View visit history</Link>
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
