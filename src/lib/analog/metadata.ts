import tournamentCatalogJson from '#/data/tournaments.json'
import type { TournamentCatalog, TournamentConfig, TournamentId } from './types'

const tournamentCatalog = tournamentCatalogJson as TournamentCatalog

export function listTournaments() {
  return tournamentCatalog.tournaments
}

export function getTournament(tournamentId: TournamentId) {
  const tournament = tournamentCatalog.tournaments.find(
    (entry) => entry.id === tournamentId,
  )

  if (!tournament) {
    throw new Error(`Unknown tournament: ${tournamentId}`)
  }

  return tournament
}

export function getTournamentYear(
  tournamentId: TournamentId,
  year: number,
): TournamentConfig['years'][number] {
  const tournament = getTournament(tournamentId)
  const tournamentYear = tournament.years.find((entry) => entry.year === year)

  if (!tournamentYear) {
    throw new Error(`Unknown year ${year} for tournament ${tournamentId}`)
  }

  return tournamentYear
}

export function getCandidateYears(tournamentId: TournamentId, targetYear: number) {
  return getTournament(tournamentId).years.filter((entry) => entry.year !== targetYear)
}

