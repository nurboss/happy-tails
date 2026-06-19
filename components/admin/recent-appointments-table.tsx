import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { STATUS_LABELS } from "@/lib/auth/appointments";
import { cn } from "@/lib/utils";

export type RecentAppointmentRow = {
  id: string;
  petName: string;
  ownerName: string;
  doctorName: string | null;
  status: keyof typeof STATUS_LABELS;
  scheduledAt: string;
};

const STATUS_BADGE: Record<
  RecentAppointmentRow["status"],
  { className: string }
> = {
  PENDING: {
    className: "border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300",
  },
  CONFIRMED: {
    className: "border-primary/30 bg-primary/10 text-primary",
  },
  CHECKED_IN: {
    className: "border-sky-500/30 bg-sky-500/10 text-sky-800 dark:text-sky-300",
  },
  IN_TREATMENT: {
    className: "border-violet-500/30 bg-violet-500/10 text-violet-800 dark:text-violet-300",
  },
  COMPLETED: {
    className: "border-accent/30 bg-accent/10 text-accent",
  },
  CANCELLED: {
    className: "border-border bg-muted text-muted-foreground",
  },
};

type RecentAppointmentsTableProps = {
  rows: RecentAppointmentRow[];
};

export function RecentAppointmentsTable({ rows }: RecentAppointmentsTableProps) {
  return (
    <Card className="border-border/70 shadow-sm ring-1 ring-foreground/5">
      <CardHeader className="flex flex-row items-center justify-between gap-4 border-b border-border/50">
        <div>
          <CardTitle>Recent appointments</CardTitle>
          <CardDescription>Latest bookings across the clinic</CardDescription>
        </div>
        <Button variant="outline" size="sm" asChild>
          <Link href="/admin/appointments">View all</Link>
        </Button>
      </CardHeader>
      <CardContent className="px-0 pb-0">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="pl-6">Pet / Owner</TableHead>
              <TableHead>Doctor</TableHead>
              <TableHead>Scheduled</TableHead>
              <TableHead className="pr-6">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="py-10 text-center text-muted-foreground">
                  No appointments yet.
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row) => (
                <TableRow key={row.id} className="group/row">
                  <TableCell className="pl-6">
                    <div className="font-medium">{row.petName}</div>
                    <div className="text-xs text-muted-foreground">{row.ownerName}</div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {row.doctorName ?? "—"}
                  </TableCell>
                  <TableCell>
                    {new Intl.DateTimeFormat("en-BD", {
                      dateStyle: "short",
                      timeStyle: "short",
                    }).format(new Date(row.scheduledAt))}
                  </TableCell>
                  <TableCell className="pr-6">
                    <Badge
                      variant="outline"
                      className={cn("font-medium", STATUS_BADGE[row.status].className)}
                    >
                      {STATUS_LABELS[row.status]}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
