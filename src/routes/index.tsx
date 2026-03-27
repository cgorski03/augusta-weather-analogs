import { createFileRoute } from '@tanstack/react-router'
import { startTransition, useEffect, useState } from 'react'
import { useServerFn } from '@tanstack/react-start'
import { listTournaments } from '#/lib/analog/metadata'
import type { AnalogResult, BacktestResult, TournamentId } from '#/lib/analog/types'
import { runAnalogBacktestRpc } from '#/lib/backtest/runAnalogBacktestRpc'
import { Button } from '#/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '#/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '#/components/ui/table'

export const Route = createFileRoute('/')({ component: App })

const tournaments = listTournaments()
const defaultTournament = tournaments.find((entry) => entry.id === 'valspar') ?? tournaments[0]

function App() {
  const runBacktest = useServerFn(runAnalogBacktestRpc)
  const [selectedTournamentId, setSelectedTournamentId] = useState<TournamentId>(
    defaultTournament.id,
  )
  const [selectedYear, setSelectedYear] = useState(
    defaultTournament.years[defaultTournament.years.length - 1]?.year ??
      new Date().getFullYear(),
  )
  const [result, setResult] = useState<BacktestResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const selectedTournament =
    tournaments.find((entry) => entry.id === selectedTournamentId) ?? defaultTournament

  useEffect(() => {
    const latestYear =
      selectedTournament.years[selectedTournament.years.length - 1]?.year ??
      new Date().getFullYear()

    setSelectedYear(latestYear)
    setResult(null)
    setError(null)
  }, [selectedTournament])

  async function handleRunBacktest() {
    setIsLoading(true)
    setError(null)

    try {
      const nextResult = await runBacktest({
        data: {
          tournamentId: selectedTournament.id,
          targetYear: selectedYear,
        },
      })

      startTransition(() => {
        setResult(nextResult)
      })
    } catch (err) {
      setResult(null)
      setError(err instanceof Error ? err.message : 'Backtest failed.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6">
      <Card className="border-border/70 bg-card/95 shadow-[0_20px_60px_rgba(15,77,50,0.08)]">
        <CardHeader className="gap-3 border-b border-border/70">
          <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-primary/80">
            TourIQ Tournament Analog Finder
          </p>
          <CardTitle className="text-3xl leading-tight font-semibold tracking-tight text-foreground sm:text-4xl">
            Weather analog backtests for tournament-year course setup.
          </CardTitle>
          <CardDescription className="max-w-3xl text-sm leading-7 text-muted-foreground">
            Start with a historical year, pull the 30-day lead-in weather plus
            tournament week conditions, and rank same-event analogs.
          </CardDescription>
        </CardHeader>

        <CardContent className="grid gap-4 pt-6 md:grid-cols-[minmax(0,1fr)_220px_180px]">
          <div className="space-y-2">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
              Tournament
            </p>
            <Select
              value={selectedTournament.id}
              onValueChange={(value) =>
                setSelectedTournamentId(value as TournamentId)
              }
            >
              <SelectTrigger className="h-10 w-full rounded-md border-border bg-background px-3 text-foreground shadow-none">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {tournaments.map((tournament) => (
                  <SelectItem key={tournament.id} value={tournament.id}>
                    {tournament.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
              Target year
            </p>
            <Select
              value={String(selectedYear)}
              onValueChange={(value) => setSelectedYear(Number(value))}
            >
              <SelectTrigger className="h-10 w-full rounded-md border-border bg-background px-3 text-foreground shadow-none">
                <SelectValue />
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
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
              Run
            </p>
            <Button
              type="button"
              onClick={handleRunBacktest}
              disabled={isLoading}
              className="h-10 w-full rounded-md border border-primary/80 bg-primary px-4 text-primary-foreground shadow-none hover:bg-primary/92"
            >
              {isLoading ? 'Running...' : 'Run backtest'}
            </Button>
          </div>
        </CardContent>
      </Card>

      <section className="grid gap-4 md:grid-cols-3">
        <Stat label="Course" value={selectedTournament.course} />
        <Stat
          label="Coverage"
          value={`${selectedTournament.years[0]?.year}-${
            selectedTournament.years[selectedTournament.years.length - 1]?.year
          }`}
        />
        <Stat
          label="Target start"
          value={
            selectedTournament.years.find((entry) => entry.year === selectedYear)
              ?.startDate ?? 'Unknown'
          }
        />
      </section>

      {error ? (
        <Card className="border-destructive/30 bg-destructive/8 text-destructive shadow-none">
          <CardContent className="px-4 py-4 text-sm">{error}</CardContent>
        </Card>
      ) : null}

      {result ? (
        <>
          <Card className="border-border/70 bg-card/95 shadow-[0_20px_60px_rgba(15,77,50,0.06)]">
            <CardHeader className="border-b border-border/70">
              <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-primary/80">
                Target profile
              </p>
            </CardHeader>
            <CardContent className="grid gap-3 pt-6 md:grid-cols-4">
              <Stat
                label="Weighted precip"
                value={`${result.targetProfile.weightedPrecipMm} mm`}
              />
              <Stat
                label="Weighted avg temp"
                value={`${result.targetProfile.weightedAvgTempF} F`}
              />
              <Stat
                label="Tournament week precip"
                value={`${result.targetTournamentWeek.totalPrecipMm} mm`}
              />
              <Stat
                label="Tournament week avg temp"
                value={`${result.targetTournamentWeek.avgTempF} F`}
              />
            </CardContent>
          </Card>

          <Card className="overflow-hidden border-border/70 bg-card/95 shadow-[0_20px_60px_rgba(15,77,50,0.06)]">
            <CardHeader className="border-b border-border/70">
              <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-primary/80">
                Ranked analogs
              </p>
              <CardDescription className="text-sm text-muted-foreground">
                Same-tournament years only. Candidates failing tournament-week
                filters are omitted.
              </CardDescription>
            </CardHeader>

            {result.analogs.length > 0 ? (
              <CardContent className="p-0">
                <Table>
                  <TableHeader className="bg-muted/60">
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="px-4 py-3 text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                        Year
                      </TableHead>
                      <TableHead className="px-4 py-3 text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                        Score
                      </TableHead>
                      <TableHead className="px-4 py-3 text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                        Distance
                      </TableHead>
                      <TableHead className="px-4 py-3 text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                        Precip
                      </TableHead>
                      <TableHead className="px-4 py-3 text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                        Temp
                      </TableHead>
                      <TableHead className="px-4 py-3 text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                        Week precip
                      </TableHead>
                      <TableHead className="px-4 py-3 text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                        Week temp
                      </TableHead>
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
        </>
      ) : null}
    </main>
  )
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <Card className="rounded-md border-border bg-card/95 shadow-[0_16px_40px_rgba(15,77,50,0.04)]">
      <CardContent className="px-4 py-4">
        <dt className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
          {label}
        </dt>
        <dd className="mt-2 break-words text-sm leading-6 text-foreground">
          {value}
        </dd>
      </CardContent>
    </Card>
  )
}

function AnalogRow({ analog }: { analog: AnalogResult }) {
  return (
    <TableRow className="border-border/70">
      <TableCell className="px-4 py-4 align-top">{analog.year}</TableCell>
      <TableCell className="px-4 py-4 align-top">
        {analog.similarityScore}
      </TableCell>
      <TableCell className="px-4 py-4 align-top">{analog.distance}</TableCell>
      <TableCell className="px-4 py-4 align-top">
        {analog.preWeightedPrecipMm} mm
        <span className="mt-1 block text-xs text-muted-foreground">
          {formatSignedValue(analog.targetDiff.preWeightedPrecipMm)} mm
        </span>
      </TableCell>
      <TableCell className="px-4 py-4 align-top">
        {analog.preWeightedAvgTempF} F
        <span className="mt-1 block text-xs text-muted-foreground">
          {formatSignedValue(analog.targetDiff.preWeightedAvgTempF)} F
        </span>
      </TableCell>
      <TableCell className="px-4 py-4 align-top">
        {analog.tournamentWeekPrecipMm} mm
        <span className="mt-1 block text-xs text-muted-foreground">
          {formatSignedValue(analog.targetDiff.tournamentWeekPrecipMm)} mm
        </span>
      </TableCell>
      <TableCell className="px-4 py-4 align-top">
        {analog.tournamentWeekAvgTempF} F
        <span className="mt-1 block text-xs text-muted-foreground">
          {formatSignedValue(analog.targetDiff.tournamentWeekAvgTempF)} F
        </span>
      </TableCell>
    </TableRow>
  )
}

function formatSignedValue(value: number) {
  return value > 0 ? `+${value}` : String(value)
}
