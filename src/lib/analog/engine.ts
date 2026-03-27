import { ANALOG_CONFIG, type AnalogConfig } from "./constants";
import type {
  AnalogResult,
  ConditionsProfile,
  ExcludedAnalogResult,
  TournamentWeekSummary,
  TournamentYearWeather,
} from "./types";

function getTimeWeight(daysOut: number, config: AnalogConfig) {
  return daysOut <= config.recentWeightDays
    ? config.recentWeight
    : config.earlyWeight;
}

export function buildConditionsProfile(
  tournamentYear: TournamentYearWeather,
  config: AnalogConfig = ANALOG_CONFIG,
): ConditionsProfile {
  const weightedPrecipMm = tournamentYear.preTournament.reduce((sum, day) => {
    return sum + day.precipMm * getTimeWeight(day.daysOut, config);
  }, 0);

  const weightedTemp = tournamentYear.preTournament.reduce((sum, day) => {
    return sum + day.tempHighF * getTimeWeight(day.daysOut, config);
  }, 0);

  const totalWeight = tournamentYear.preTournament.reduce((sum, day) => {
    return sum + getTimeWeight(day.daysOut, config);
  }, 0);

  return {
    weightedPrecipMm: round(weightedPrecipMm),
    weightedAvgTempF: round(weightedTemp / totalWeight),
  };
}

export function summarizeTournamentWeek(
  tournamentYear: TournamentYearWeather,
): TournamentWeekSummary {
  const totalPrecipMm = tournamentYear.tournamentWeek.reduce((sum, day) => {
    return sum + day.precipMm;
  }, 0);

  const avgTempF =
    tournamentYear.tournamentWeek.reduce((sum, day) => sum + day.tempHighF, 0) /
    tournamentYear.tournamentWeek.length;
  const avgWindMph =
    tournamentYear.tournamentWeek.reduce((sum, day) => sum + day.windSpeedMph, 0) /
    tournamentYear.tournamentWeek.length;

  return {
    totalPrecipMm: round(totalPrecipMm),
    avgTempF: round(avgTempF),
    avgWindMph: round(avgWindMph),
  };
}

export function computeAnalogs(
  target: TournamentYearWeather,
  candidates: TournamentYearWeather[],
  config: AnalogConfig = ANALOG_CONFIG,
): {
  analogs: AnalogResult[];
  excludedAnalogs: ExcludedAnalogResult[];
} {
  const targetProfile = buildConditionsProfile(target, config);
  const targetWeek = summarizeTournamentWeek(target);

  const scoredCandidates = candidates
    .map((candidate) => {
      const candidateProfile = buildConditionsProfile(candidate, config);
      const candidateWeek = summarizeTournamentWeek(candidate);
      const precipDeltaMm =
        candidateProfile.weightedPrecipMm - targetProfile.weightedPrecipMm;
      const precipDistance =
        precipDeltaMm > 0
          ? (precipDeltaMm * config.wetterCandidatePenalty) /
            config.precipDistanceNormalizerMm
          : Math.abs(precipDeltaMm * config.drierCandidatePenalty) /
            config.precipDistanceNormalizerMm;
      const preTournamentTempDistance =
        Math.abs(
          candidateProfile.weightedAvgTempF - targetProfile.weightedAvgTempF,
        ) / config.tempDistanceNormalizerF;
      const tournamentWeekPrecipDiff = round(
        candidateWeek.totalPrecipMm - targetWeek.totalPrecipMm,
      );
      const tournamentWeekTempDiff = round(
        candidateWeek.avgTempF - targetWeek.avgTempF,
      );
      const tournamentWeekWindDiff = round(
        candidateWeek.avgWindMph - targetWeek.avgWindMph,
      );
      const tournamentWeekPrecipDistance =
        Math.abs(tournamentWeekPrecipDiff) /
        config.tournamentWeekPrecipDistanceNormalizerMm;
      const tournamentWeekTempDistance =
        Math.abs(tournamentWeekTempDiff) /
        config.tournamentWeekTempDistanceNormalizerF;
      const windDistance =
        Math.abs(tournamentWeekWindDiff) / config.windDistanceNormalizerMph;
      const conditioningDistance = Math.sqrt(
        precipDistance ** 2 + preTournamentTempDistance ** 2,
      );
      const playabilityDistance = Math.sqrt(
        tournamentWeekPrecipDistance ** 2 +
          tournamentWeekTempDistance ** 2 +
          windDistance ** 2,
      );
      const distance =
        conditioningDistance * config.conditioningDistanceWeight +
        playabilityDistance * config.playabilityDistanceWeight;
      const exclusionReasons = [];

      if (
        Math.abs(tournamentWeekPrecipDiff) >
        config.tournamentWeekPrecipThresholdMm
      ) {
        exclusionReasons.push(
          `Tournament week precip diff ${formatSignedValue(tournamentWeekPrecipDiff)} mm exceeded ${config.tournamentWeekPrecipThresholdMm} mm`,
        );
      }

      if (
        Math.abs(tournamentWeekTempDiff) > config.tournamentWeekTempThresholdF
      ) {
        exclusionReasons.push(
          `Tournament week avg temp diff ${formatSignedValue(tournamentWeekTempDiff)} F exceeded ${config.tournamentWeekTempThresholdF} F`,
        );
      }

      if (
        Math.abs(tournamentWeekWindDiff) > config.tournamentWeekWindThresholdMph
      ) {
        exclusionReasons.push(
          `Tournament week avg wind diff ${formatSignedValue(tournamentWeekWindDiff)} mph exceeded ${config.tournamentWeekWindThresholdMph} mph`,
        );
      }

      return {
        year: candidate.year,
        similarityScore: round(100 / (1 + distance)),
        distance: round(distance),
        conditioningDistance: round(conditioningDistance),
        playabilityDistance: round(playabilityDistance),
        preWeightedPrecipMm: candidateProfile.weightedPrecipMm,
        preWeightedAvgTempF: candidateProfile.weightedAvgTempF,
        tournamentWeekPrecipMm: candidateWeek.totalPrecipMm,
        tournamentWeekAvgTempF: candidateWeek.avgTempF,
        tournamentWeekAvgWindMph: candidateWeek.avgWindMph,
        targetDiff: {
          preWeightedPrecipMm: round(
            candidateProfile.weightedPrecipMm - targetProfile.weightedPrecipMm,
          ),
          preWeightedAvgTempF: round(
            candidateProfile.weightedAvgTempF - targetProfile.weightedAvgTempF,
          ),
          tournamentWeekPrecipMm: tournamentWeekPrecipDiff,
          tournamentWeekAvgTempF: tournamentWeekTempDiff,
          tournamentWeekAvgWindMph: tournamentWeekWindDiff,
        },
        exclusionReasons,
      };
    })

  return {
    analogs: scoredCandidates
      .filter((candidate) => candidate.exclusionReasons.length === 0)
      .map(({ exclusionReasons: _exclusionReasons, ...candidate }) => candidate)
      .sort((left, right) => left.distance - right.distance),
    excludedAnalogs: scoredCandidates
      .filter((candidate) => candidate.exclusionReasons.length > 0)
      .sort((left, right) => right.distance - left.distance),
  };
}

function round(value: number) {
  return Number(value.toFixed(1));
}

function formatSignedValue(value: number) {
  return value > 0 ? `+${value}` : String(value);
}
