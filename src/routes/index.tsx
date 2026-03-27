import { createFileRoute } from '@tanstack/react-router'
import { startTransition, useEffect, useState } from 'react'
import { useServerFn } from '@tanstack/react-start'
import { listTournaments } from '#/lib/analog/metadata'
import type { AnalogResult, BacktestResult, TournamentId } from '#/lib/analog/types'
import { runAnalogBacktestRpc } from '#/lib/backtest/runAnalogBacktestRpc'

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
    <main className="page-wrap px-4 py-10">
      <section className="panel rise-in rounded-[1.4rem] px-5 py-5 sm:px-7 sm:py-7">
        <p className="eyebrow">TourIQ Tournament Analog Finder</p>
        <h1 className="mt-3 max-w-3xl text-3xl font-semibold tracking-tight sm:text-4xl">
          Weather analog backtests for tournament-year course setup.
        </h1>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-[var(--ink-soft)]">
          Start with a historical year, pull the 30-day lead-in weather plus
          tournament week conditions, and rank same-event analogs.
        </p>

        <div className="mt-8 grid gap-4 md:grid-cols-[1fr_220px_180px]">
          <label className="field">
            <span className="field-label">Tournament</span>
            <select
              value={selectedTournament.id}
              onChange={(event) =>
                setSelectedTournamentId(event.target.value as TournamentId)
              }
              className="field-input"
            >
              {tournaments.map((tournament) => (
                <option key={tournament.id} value={tournament.id}>
                  {tournament.name}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span className="field-label">Target year</span>
            <select
              value={selectedYear}
              onChange={(event) => setSelectedYear(Number(event.target.value))}
              className="field-input"
            >
              {selectedTournament.years
                .slice()
                .reverse()
                .map((entry) => (
                  <option key={entry.year} value={entry.year}>
                    {entry.year}
                  </option>
                ))}
            </select>
          </label>

          <div className="field">
            <span className="field-label">Run</span>
            <button
              type="button"
              onClick={handleRunBacktest}
              disabled={isLoading}
              className="action-button"
            >
              {isLoading ? 'Running...' : 'Run backtest'}
            </button>
          </div>
        </div>

        <dl className="mt-8 grid gap-3 text-sm md:grid-cols-3">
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
        </dl>
      </section>

      {error ? (
        <section className="panel mt-6 rounded-[1.2rem] px-5 py-4 text-sm text-[var(--danger)]">
          {error}
        </section>
      ) : null}

      {result ? (
        <>
          <section className="panel mt-6 rounded-[1.2rem] px-5 py-5">
            <p className="eyebrow">Target profile</p>
            <div className="mt-4 grid gap-3 md:grid-cols-4">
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
            </div>
          </section>

          <section className="panel mt-6 overflow-hidden rounded-[1.2rem]">
            <div className="border-b border-[var(--line)] px-5 py-4">
              <p className="eyebrow">Ranked analogs</p>
              <p className="mt-2 text-sm text-[var(--ink-soft)]">
                Same-tournament years only. Candidates failing tournament-week
                filters are omitted.
              </p>
            </div>

            {result.analogs.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="result-table">
                  <thead>
                    <tr>
                      <th>Year</th>
                      <th>Score</th>
                      <th>Distance</th>
                      <th>Precip</th>
                      <th>Temp</th>
                      <th>Week precip</th>
                      <th>Week temp</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.analogs.map((analog) => (
                      <AnalogRow key={analog.year} analog={analog} />
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="px-5 py-8 text-sm text-[var(--ink-soft)]">
                No valid analog found.
              </div>
            )}
          </section>
        </>
      ) : null}
    </main>
  )
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="stat-card">
      <dt className="field-label">{label}</dt>
      <dd className="mt-2 text-sm leading-6 break-words">{value}</dd>
    </div>
  )
}

function AnalogRow({ analog }: { analog: AnalogResult }) {
  return (
    <tr>
      <td>{analog.year}</td>
      <td>{analog.similarityScore}</td>
      <td>{analog.distance}</td>
      <td>
        {analog.preWeightedPrecipMm} mm
        <span className="cell-delta">
          {formatSignedValue(analog.targetDiff.preWeightedPrecipMm)} mm
        </span>
      </td>
      <td>
        {analog.preWeightedAvgTempF} F
        <span className="cell-delta">
          {formatSignedValue(analog.targetDiff.preWeightedAvgTempF)} F
        </span>
      </td>
      <td>
        {analog.tournamentWeekPrecipMm} mm
        <span className="cell-delta">
          {formatSignedValue(analog.targetDiff.tournamentWeekPrecipMm)} mm
        </span>
      </td>
      <td>
        {analog.tournamentWeekAvgTempF} F
        <span className="cell-delta">
          {formatSignedValue(analog.targetDiff.tournamentWeekAvgTempF)} F
        </span>
      </td>
    </tr>
  )
}

function formatSignedValue(value: number) {
  return value > 0 ? `+${value}` : String(value)
}
