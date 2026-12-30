import type { Metadata } from "next";
import { IpSearch } from "@/components/ip-search";
import { PageHeading } from "@/components/page-heading";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Reputación de IP",
  description:
    "Consulta de reputación de direcciones IP con AbuseIPDB: puntuación de abuso, informes y datos de conexión.",
};

export default function IpPage() {
  return (
    <div className="space-y-6">
      <PageHeading
        title="Reputación de IP"
        description="Comprueba si una dirección IP está reportada como maliciosa usando la API pública de AbuseIPDB."
      />

      <IpSearch />

      <Card>
        <CardHeader>
          <CardTitle>Cómo funciona</CardTitle>
          <CardDescription>
            Requisitos y limitaciones de esta consulta
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="list-disc space-y-2 pl-5 text-sm text-muted-foreground">
            <li>
              La clave de AbuseIPDB se lee del entorno{" "}
              <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
                ABUSEIPDB_API_KEY
              </code>{" "}
              y nunca se expone al navegador.
            </li>
            <li>
              Sin clave configurada, la API responde 503 con instrucciones para
              crear una gratuita en abuseipdb.com.
            </li>
            <li>
              Solo se consultan IPs públicas (IPv4/IPv6) y los informes se
              agregan en una ventana de 90 días.
            </li>
            <li>
              Las respuestas de AbuseIPDB no se cachean: cada consulta consulta
              el servicio en vivo.
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
