import { Suspense } from "react";
import { PageHeading } from "@/components/page-heading";
import {
  ChartSkeleton,
  ListSkeleton,
  StatsSkeleton,
  TableSkeleton,
} from "@/components/skeletons";
import {
  HomeStats,
  LatestNews,
  RecentCves,
  RecentKev,
  RansomwareWidget,
  SeverityWidget,
} from "@/components/widgets";

export default function HomePage() {
  return (
    <div className="space-y-6">
      <PageHeading
        title="Resumen"
        description="Estado de las fuentes de inteligencia de amenazas: vulnerabilidades, explotación activa, ransomware y noticias."
      />

      <Suspense fallback={<StatsSkeleton />}>
        <HomeStats />
      </Suspense>

      <div className="grid gap-6 xl:grid-cols-2">
        <Suspense fallback={<ChartSkeleton />}>
          <SeverityWidget />
        </Suspense>
        <Suspense fallback={<ChartSkeleton />}>
          <RansomwareWidget />
        </Suspense>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Suspense fallback={<ListSkeleton />}>
          <RecentCves />
        </Suspense>
        <Suspense fallback={<ListSkeleton />}>
          <LatestNews />
        </Suspense>
      </div>

      <Suspense fallback={<TableSkeleton />}>
        <RecentKev />
      </Suspense>
    </div>
  );
}
