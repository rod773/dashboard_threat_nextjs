import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate } from "@/lib/format";
import type { KevEntry } from "@/lib/types";
import Link from "next/link";

export function KevTable({ entries }: { entries: KevEntry[] }) {
  if (entries.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
        Sin resultados.
      </p>
    );
  }

  return (
    <div className="rounded-lg border border-border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>CVE</TableHead>
            <TableHead>Producto</TableHead>
            <TableHead>Vulnerabilidad</TableHead>
            <TableHead>Añadida</TableHead>
            <TableHead>Vence</TableHead>
            <TableHead>Ransomware</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {entries.map((entry) => (
            <TableRow key={entry.cveId}>
              <TableCell>
                <Link
                  href={`/cves/${entry.cveId}`}
                  className="font-mono text-xs font-semibold text-primary hover:underline"
                >
                  {entry.cveId}
                </Link>
              </TableCell>
              <TableCell className="max-w-40 truncate" title={`${entry.vendorProject} ${entry.product}`}>
                {entry.vendorProject} {entry.product}
              </TableCell>
              <TableCell className="max-w-56 truncate" title={entry.vulnerabilityName}>
                {entry.vulnerabilityName}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {formatDate(entry.dateAdded)}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {formatDate(entry.dueDate)}
              </TableCell>
              <TableCell>
                {entry.knownRansomwareCampaignUse === "Known" ? (
                  <Badge variant="destructive">Conocido</Badge>
                ) : (
                  <Badge variant="secondary">Desconocido</Badge>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
