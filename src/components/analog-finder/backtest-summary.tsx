import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "#/components/ui/card";
import type { BacktestResult, TournamentConfig } from "#/lib/analog/types";
import { StatCard } from "./stat-card";

export function BacktestSummary({
  selectedTournament,
  selectedYear,
  result,
}: {
  selectedTournament: TournamentConfig;
  selectedYear: number;
  result: BacktestResult | undefined;
}) {
  const selectedYearEntry = selectedTournament.years.find(
    (entry) => entry.year === selectedYear,
  );

  return (
    <>
      <section className="grid gap-4 md:grid-cols-3">
        <StatCard label="Course" value={selectedTournament.course} />
        <StatCard
          label="Coverage"
          value={`${selectedTournament.years[0]?.year}-${
            selectedTournament.years[selectedTournament.years.length - 1]?.year
          }`}
        />
        <StatCard
          label="Target start"
          value={selectedYearEntry?.startDate ?? "Unknown"}
        />
      </section>

      {result ? (
        <Card className="border-border/70 bg-card/95 shadow-[0_20px_60px_rgba(15,77,50,0.06)]">
          <CardHeader className="gap-2 border-b border-border/70">
            <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-primary/80">
              Target year profile
            </p>
            <CardDescription className="max-w-4xl text-sm leading-6 text-muted-foreground">
              These values describe the selected year only. They are the
              baseline the analog table compares against below.
            </CardDescription>
            <CardDescription className="max-w-4xl text-sm leading-6 text-muted-foreground">
              Weighted precip uses the 30 days before round 1, with days 1-10
              counted twice and days 11-30 counted once.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 pt-6 md:grid-cols-5">
            <StatCard
              label="Weighted precip"
              value={`${result.targetProfile.weightedPrecipMm} mm`}
            />
            <StatCard
              label="Weighted avg temp"
              value={`${result.targetProfile.weightedAvgTempF} F`}
            />
            <StatCard
              label="Tournament week precip"
              value={`${result.targetTournamentWeek.totalPrecipMm} mm`}
            />
            <StatCard
              label="Tournament week avg temp"
              value={`${result.targetTournamentWeek.avgTempF} F`}
            />
            <StatCard
              label="Tournament week avg wind"
              value={`${result.targetTournamentWeek.avgWindMph} mph`}
            />
          </CardContent>
        </Card>
      ) : null}
    </>
  );
}
