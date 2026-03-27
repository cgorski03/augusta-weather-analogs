import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "#/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "#/components/ui/table";
import type { AnalogResult, BacktestResult } from "#/lib/analog/types";

export function BacktestResults({
  result,
}: {
  result: BacktestResult | undefined;
}) {
  if (!result) {
    return null;
  }

  return (
    <Card className="overflow-hidden gap-0 border-border/70 bg-card/95 shadow-[0_20px_60px_rgba(15,77,50,0.06)]">
      <CardHeader className="border-b border-border/70">
        <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-primary/80">
          Ranked analogs
        </p>
        <CardDescription className="text-sm text-muted-foreground">
          Same-tournament years only. Candidates failing tournament-week filters
          are omitted.
        </CardDescription>
      </CardHeader>

      {result.analogs.length > 0 ? (
        <CardContent className="p-0">
          <Table>
            <TableHeader className=" bg-muted/60">
              <TableRow className="hover:bg-transparent">
                <ResultsHead>Year</ResultsHead>
                <ResultsHead>Score</ResultsHead>
                <ResultsHead>Distance</ResultsHead>
                <ResultsHead>Precip</ResultsHead>
                <ResultsHead>Temp</ResultsHead>
                <ResultsHead>Week precip</ResultsHead>
                <ResultsHead>Week temp</ResultsHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {result.analogs.map((analog) => (
                <AnalogRow key={analog.year} analog={analog} />
              ))}
            </TableBody>
          </Table>
        </CardContent>
      ) : (
        <CardContent className="px-4 py-8 text-sm text-muted-foreground">
          No valid analog found.
        </CardContent>
      )}
    </Card>
  );
}

function ResultsHead({ children }: { children: React.ReactNode }) {
  return (
    <TableHead className="px-4 py-3 text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
      {children}
    </TableHead>
  );
}

function AnalogRow({ analog }: { analog: AnalogResult }) {
  return (
    <TableRow className="border-border/70">
      <TableCell className="px-4 py-4 align-top">{analog.year}</TableCell>
      <TableCell className="px-4 py-4 align-top">
        {analog.similarityScore}
      </TableCell>
      <TableCell className="px-4 py-4 align-top">{analog.distance}</TableCell>
      <ValueCell
        value={`${analog.preWeightedPrecipMm} mm`}
        delta={`${formatSignedValue(analog.targetDiff.preWeightedPrecipMm)} mm`}
      />
      <ValueCell
        value={`${analog.preWeightedAvgTempF} F`}
        delta={`${formatSignedValue(analog.targetDiff.preWeightedAvgTempF)} F`}
      />
      <ValueCell
        value={`${analog.tournamentWeekPrecipMm} mm`}
        delta={`${formatSignedValue(analog.targetDiff.tournamentWeekPrecipMm)} mm`}
      />
      <ValueCell
        value={`${analog.tournamentWeekAvgTempF} F`}
        delta={`${formatSignedValue(analog.targetDiff.tournamentWeekAvgTempF)} F`}
      />
    </TableRow>
  );
}

function ValueCell({ value, delta }: { value: string; delta: string }) {
  return (
    <TableCell className="px-4 py-4 align-top">
      {value}
      <span className="mt-1 block text-xs text-muted-foreground">{delta}</span>
    </TableCell>
  );
}

function formatSignedValue(value: number) {
  return value > 0 ? `+${value}` : String(value);
}
