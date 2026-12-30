"use client";

import { useState, type FormEvent } from "react";
import { Loader2, Search, ShieldAlert, ShieldCheck } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { formatDate } from "@/lib/format";
import type { IpReputation } from "@/lib/types";

type State =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ok"; data: IpReputation };

function scoreMeta(score: number) {
  if (score >= 75) return { label: "Malicioso probable", className: "text-red-400", bar: "bg-red-500" };
  if (score >= 25) return { label: "Sospechoso", className: "text-amber-400", bar: "bg-amber-500" };
  return { label: "Limpio", className: "text-emerald-400", bar: "bg-emerald-500" };
}

export function IpSearch() {
  const [value, setValue] = useState("");
  const [state, setState] = useState<State>({ status: "idle" });

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const ip = value.trim();
    if (!ip) return;
    setState({ status: "loading" });
    try {
      const res = await fetch(`/api/ip?ip=${encodeURIComponent(ip)}`);
      const json = (await res.json()) as Partial<IpReputation> & {
        error?: string;
      };
      if (!res.ok || json.error || typeof json.ipAddress !== "string") {
        setState({
          status: "error",
          message: json.error ?? "Error desconocido.",
        });
      } else {
        setState({ status: "ok", data: json as IpReputation });
      }
    } catch {
      setState({ status: "error", message: "No se pudo completar la consulta." });
    }
  }

  const score = state.status === "ok" ? scoreMeta(state.data.abuseConfidenceScore) : null;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Consultar reputación de una IP</CardTitle>
          <CardDescription>
            Datos de AbuseIPDB: puntuación de abuso, informes y datos de conexión.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="flex flex-wrap items-center gap-2">
            <Input
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="Ej. 8.8.8.8"
              className="max-w-xs font-mono"
              aria-label="Dirección IP"
            />
            <Button type="submit" disabled={state.status === "loading"}>
              {state.status === "loading" ? (
                <Loader2 className="animate-spin" aria-hidden />
              ) : (
                <Search aria-hidden />
              )}
              Consultar
            </Button>
          </form>
        </CardContent>
      </Card>

      {state.status === "error" && (
        <Alert variant="destructive">
          <ShieldAlert aria-hidden />
          <AlertTitle>No se pudo consultar</AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      )}

      {state.status === "ok" && score && (
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="font-mono">{state.data.ipAddress}</CardTitle>
              <div className="flex items-center gap-2">
                {state.data.abuseConfidenceScore >= 75 ? (
                  <ShieldAlert className="size-4 text-red-400" aria-hidden />
                ) : (
                  <ShieldCheck className="size-4 text-emerald-400" aria-hidden />
                )}
                <span className={`text-sm font-semibold ${score.className}`}>
                  {score.label}
                </span>
              </div>
            </div>
            <CardDescription>
              {state.data.isPublic ? "IP pública" : "IP no pública"} ·{" "}
              {state.data.countryName ?? state.data.countryCode ?? "País desconocido"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Puntuación de abuso</span>
                <span className="font-mono font-medium text-foreground">
                  {state.data.abuseConfidenceScore} / 100
                </span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className={`h-full rounded-full ${score.bar}`}
                  style={{ width: `${state.data.abuseConfidenceScore}%` }}
                />
              </div>
            </div>

            <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <dt className="text-xs text-muted-foreground">ISP</dt>
                <dd className="text-sm">{state.data.isp ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Dominio</dt>
                <dd className="text-sm">{state.data.domain ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Tipo de uso</dt>
                <dd className="text-sm">{state.data.usageType ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Informes totales</dt>
                <dd className="text-sm font-medium">{state.data.totalReports}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Usuarios que informaron</dt>
                <dd className="text-sm font-medium">{state.data.numDistinctUsers}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Último informe</dt>
                <dd className="text-sm">{formatDate(state.data.lastReportedAt ?? "")}</dd>
              </div>
            </dl>

            <div className="flex flex-wrap gap-2">
              <Badge variant={state.data.totalReports > 0 ? "destructive" : "secondary"}>
                {state.data.totalReports > 0
                  ? `${state.data.totalReports} informes en 90 días`
                  : "Sin informes en 90 días"}
              </Badge>
              {state.data.countryCode && (
                <Badge variant="outline">{state.data.countryCode}</Badge>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
