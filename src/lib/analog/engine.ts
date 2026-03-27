import { ANALOG_CONFIG, type AnalogConfig } from './constants'
import type {
  AnalogResult,
  ConditionsProfile,
  TournamentWeekSummary,
  TournamentYearWeather,
} from './types'

function getTimeWeight(daysOut: number, config: AnalogConfig) {
  return daysOut <= config.recentWeightDays
    ? config.recentWeight
    : config.earlyWeight
}

export function buildConditionsProfile(
  tournamentYear: TournamentYearWeather,
  config: AnalogConfig = ANALOG_CONFIG,
): ConditionsProfile {
  const weightedPrecipMm = tournamentYear.preTournament.reduce((sum, day) => {
    return sum + day.precipMm * getTimeWeight(day.daysOut, config)
  }, 0)

  const weightedTemp = tournamentYear.preTournament.reduce((sum, day) => {
    return sum + day.tempHighF * getTimeWeight(day.daysOut, config)
  }, 0)

  const totalWeight = tournamentYear.preTournament.reduce((sum, day) => {
    return sum + getTimeWeight(day.daysOut, config)
  }, 0)

  return {
    weightedPrecipMm: round(weightedPrecipMm),
    weightedAvgTempF: round(weightedTemp / totalWeight),
  }
}

export function summarizeTournamentWeek(
  tournamentYear: TournamentYearWeather,
): TournamentWeekSummary {
  const totalPrecipMm = tournamentYear.tournamentWeek.reduce((sum, day) => {
    return sum + day.precipMm
  }, 0)

  const avgTempF =
    tournamentYear.tournamentWeek.reduce((sum, day) => sum + day.tempHighF, 0) /
    tournamentYear.tournamentWeek.length

  return {
    totalPrecipMm: round(totalPrecipMm),
    avgTempF: round(avgTempF),
  }
}

export function computeAnalogs(
  target: TournamentYearWeather,
  candidates: TournamentYearWeather[],
  config: AnalogConfig = ANALOG_CONFIG,
): AnalogResult[] {
  const targetProfile = buildConditionsProfile(target, config)
  const targetWeek = summarizeTournamentWeek(target)

  return candidates
    .map((candidate) => {
      const candidateProfile = buildConditionsProfile(candidate, config)
      const candidateWeek = summarizeTournamentWeek(candidate)
      const precipDeltaMm =
        candidateProfile.weightedPrecipMm - targetProfile.weightedPrecipMm
      const precipDistance =
        precipDeltaMm > 0
          ? (precipDeltaMm * config.wetterCandidatePenalty) /
            config.precipDistanceNormalizerMm
          : Math.abs(precipDeltaMm * config.drierCandidatePenalty) /
            config.precipDistanceNormalizerMm
      const tempDistance =
        Math.abs(candidateProfile.weightedAvgTempF - targetProfile.weightedAvgTempF) /
        config.tempDistanceNormalizerF
      const distance = Math.sqrt(precipDistance ** 2 + tempDistance ** 2)
      const tournamentWeekPrecipDiff = round(
        candidateWeek.totalPrecipMm - targetWeek.totalPrecipMm,
      )
      const tournamentWeekTempDiff = round(candidateWeek.avgTempF - targetWeek.avgTempF)

      return {
        year: candidate.year,
        similarityScore: round(100 / (1 + distance)),
        distance: round(distance),
        preWeightedPrecipMm: candidateProfile.weightedPrecipMm,
        preWeightedAvgTempF: candidateProfile.weightedAvgTempF,
        tournamentWeekPrecipMm: candidateWeek.totalPrecipMm,
        tournamentWeekAvgTempF: candidateWeek.avgTempF,
        targetDiff: {
          preWeightedPrecipMm: round(
            candidateProfile.weightedPrecipMm - targetProfile.weightedPrecipMm,
          ),
          preWeightedAvgTempF: round(
            candidateProfile.weightedAvgTempF - targetProfile.weightedAvgTempF,
          ),
          tournamentWeekPrecipMm: tournamentWeekPrecipDiff,
          tournamentWeekAvgTempF: tournamentWeekTempDiff,
        },
      }
    })
    .filter((candidate) => {
      return (
        Math.abs(candidate.targetDiff.tournamentWeekPrecipMm) <=
          config.tournamentWeekPrecipThresholdMm &&
        Math.abs(candidate.targetDiff.tournamentWeekAvgTempF) <=
          config.tournamentWeekTempThresholdF
      )
    })
    .sort((left, right) => left.distance - right.distance)
}

function round(value: number) {
  return Number(value.toFixed(1))
}

