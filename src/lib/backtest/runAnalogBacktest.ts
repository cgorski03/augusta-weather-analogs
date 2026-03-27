import {
  buildConditionsProfile,
  computeAnalogs,
  summarizeTournamentWeek,
} from "#/lib/analog/engine";
import {
  getCandidateYears,
  getTournament,
  getTournamentYear,
} from "#/lib/analog/metadata";
import type { BacktestResult, TournamentId } from "#/lib/analog/types";
import { fetchTournamentYearWeather } from "#/lib/weather/openMeteoArchive";

export async function runAnalogBacktest(
  tournamentId: TournamentId,
  targetYear: number,
) {
  const tournament = getTournament(tournamentId);
  const targetTournamentYear = getTournamentYear(tournamentId, targetYear);
  const targetWeather = await fetchTournamentYearWeather(
    tournament,
    targetTournamentYear.year,
    targetTournamentYear.startDate,
  );
  const candidateYears = getCandidateYears(tournamentId, targetYear);
  const candidateWeather = [];

  for (const candidateYear of candidateYears) {
    candidateWeather.push(
      await fetchTournamentYearWeather(
        tournament,
        candidateYear.year,
        candidateYear.startDate,
      ),
    );
  }

  return {
    tournament,
    targetYear,
    targetProfile: buildConditionsProfile(targetWeather),
    targetTournamentWeek: summarizeTournamentWeek(targetWeather),
    ...computeAnalogs(targetWeather, candidateWeather),
  } satisfies BacktestResult;
}
