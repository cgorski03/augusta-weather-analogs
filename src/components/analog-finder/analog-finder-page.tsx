import { useState } from 'react'
import { Card, CardContent } from '#/components/ui/card'
import { listTournaments } from '#/lib/analog/metadata'
import type { TournamentConfig, TournamentId } from '#/lib/analog/types'
import { useAnalogBacktestMutation } from '#/hooks/useAnalogBacktestMutation'
import { BacktestControls } from './backtest-controls'
import { BacktestResults } from './backtest-results'
import { BacktestSummary } from './backtest-summary'

const tournaments = listTournaments()
const defaultTournament = tournaments.find((entry) => entry.id === 'valspar') ?? tournaments[0]

type SelectionState = {
  tournamentId: TournamentId
  targetYear: number
}

export function AnalogFinderPage() {
  const [selection, setSelection] = useState<SelectionState>(() =>
    getDefaultSelection(defaultTournament),
  )
  const backtestMutation = useAnalogBacktestMutation()

  const selectedTournament =
    tournaments.find((entry) => entry.id === selection.tournamentId) ??
    defaultTournament

  function handleTournamentChange(nextTournamentId: TournamentId) {
    const nextTournament = tournaments.find((entry) => entry.id === nextTournamentId)

    if (!nextTournament) {
      return
    }

    setSelection(getDefaultSelection(nextTournament))
    backtestMutation.reset()
  }

  function handleYearChange(nextYear: number) {
    setSelection((current) => ({
      ...current,
      targetYear: nextYear,
    }))
    backtestMutation.reset()
  }

  function handleRun() {
    backtestMutation.mutate(selection)
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6">
      <BacktestControls
        tournaments={tournaments}
        selectedTournament={selectedTournament}
        selectedYear={selection.targetYear}
        isPending={backtestMutation.isPending}
        onTournamentChange={handleTournamentChange}
        onYearChange={handleYearChange}
        onRun={handleRun}
      />

      <BacktestSummary
        selectedTournament={selectedTournament}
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
  )
}

function getDefaultSelection(tournament: TournamentConfig): SelectionState {
  return {
    tournamentId: tournament.id,
    targetYear:
      tournament.years[tournament.years.length - 1]?.year ??
      new Date().getFullYear(),
  }
}

