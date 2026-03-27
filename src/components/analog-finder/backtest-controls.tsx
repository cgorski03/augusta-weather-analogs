import { Button } from "#/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "#/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "#/components/ui/select";
import type { TournamentConfig } from "#/lib/analog/types";

export function BacktestControls({
  selectedTournament,
  selectedYear,
  isPending,
  onYearChange,
  onRun,
}: {
  selectedTournament: TournamentConfig;
  selectedYear: number;
  isPending: boolean;
  onYearChange: (year: number) => void;
  onRun: () => void;
}) {
  return (
    <Card className="border-border/70 bg-card/95 shadow-[0_20px_60px_rgba(15,77,50,0.08)]">
      <CardHeader className="gap-3 border-b border-border/70">
        <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-primary/80">
          Masters Analog Finder
        </p>
        <CardTitle className="text-3xl leading-tight font-semibold tracking-tight text-foreground sm:text-4xl">
          Augusta weather analogs, given tournament-year
        </CardTitle>
        <CardDescription className="max-w-3xl text-sm leading-7 text-muted-foreground">
          A single-tournament proof of concept focused on Augusta National: pull
          the 30-day lead-in weather plus tournament week conditions, then rank
          historical Masters editions as analogs.
        </CardDescription>
        <CardDescription className="text-sm text-muted-foreground">
          Source:{" "}
          <a
            href="https://github.com/cgorski03/augusta-weather-analogs"
            target="_blank"
            rel="noreferrer"
            className="text-primary underline underline-offset-4"
          >
            github.com/cgorski03/augusta-weather-analogs
          </a>
        </CardDescription>
      </CardHeader>

      <CardContent className="grid gap-4 pt-6 md:grid-cols-[minmax(0,1fr)_220px_180px]">
        <ControlField label="Tournament">
          <div className="flex h-10 items-center rounded-md border border-border bg-background px-3 text-sm text-foreground shadow-none">
            <span className="truncate">{selectedTournament.name}</span>
          </div>
        </ControlField>

        <ControlField label="Target year">
          <Select
            value={String(selectedYear)}
            onValueChange={(value) => onYearChange(Number(value))}
          >
            <SelectTrigger className="h-10 w-full rounded-md border-border bg-background px-3 text-foreground shadow-none">
              <span>{selectedYear}</span>
            </SelectTrigger>
            <SelectContent>
              {selectedTournament.years
                .slice()
                .reverse()
                .map((entry) => (
                  <SelectItem key={entry.year} value={String(entry.year)}>
                    {entry.year}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        </ControlField>

        <ControlField label="Run">
          <Button
            type="button"
            onClick={onRun}
            disabled={isPending}
            className="h-10 w-full rounded-md border border-primary/80 bg-primary px-4 text-primary-foreground shadow-none hover:bg-primary/92"
          >
            {isPending ? "Running..." : "Run backtest"}
          </Button>
        </ControlField>
      </CardContent>
    </Card>
  );
}

function ControlField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
        {label}
      </p>
      {children}
    </div>
  );
}
