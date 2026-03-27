import { useState } from "react";
import { Card, CardContent } from "#/components/ui/card";
import { getTournament } from "#/lib/analog/metadata";
import type { TournamentConfig } from "#/lib/analog/types";
import { useAnalogBacktestMutation } from "#/hooks/useAnalogBacktestMutation";
import { BacktestControls } from "./backtest-controls";
import { BacktestResults } from "./backtest-results";
import { BacktestSummary } from "./backtest-summary";

type SelectionState = {
  targetYear: number;
};

const mastersTournament = getTournament("masters");

export function AnalogFinderPage() {
  const [selection, setSelection] = useState<SelectionState>(() =>
    getDefaultSelection(mastersTournament),
  );
  const backtestMutation = useAnalogBacktestMutation();

  function handleYearChange(nextYear: number) {
    setSelection({ targetYear: nextYear });
    backtestMutation.reset();
  }

  function handleRun() {
    backtestMutation.mutate({
      tournamentId: mastersTournament.id,
      targetYear: selection.targetYear,
    });
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6">
      <BacktestControls
        selectedTournament={mastersTournament}
        selectedYear={selection.targetYear}
        isPending={backtestMutation.isPending}
        onYearChange={handleYearChange}
        onRun={handleRun}
      />

      <BacktestSummary
        selectedTournament={mastersTournament}
        selectedYear={selection.targetYear}
        result={backtestMutation.data}
      />

      {backtestMutation.error ? (
        <Card className="border-destructive/30 bg-destructive/8 text-destructive shadow-none">
          <CardContent className="px-4 py-4 text-sm">
            {backtestMutation.error.message}
          </CardContent>
        </Card>
      ) : null}

      <BacktestResults result={backtestMutation.data} />
    </main>
  );
}

function getDefaultSelection(tournament: TournamentConfig): SelectionState {
  return {
    targetYear:
      tournament.years[tournament.years.length - 1]?.year ??
      new Date().getFullYear(),
  };
}
