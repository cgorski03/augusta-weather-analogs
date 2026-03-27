export const ANALOG_CONFIG = {
  preTournamentWindowDays: 30,
  tournamentWeekDays: 4,
  recentWeightDays: 10,
  recentWeight: 2.3,
  earlyWeight: 1,
  wetterCandidatePenalty: 1.5,
  drierCandidatePenalty: 1,
  precipDistanceNormalizerMm: 40,
  tempDistanceNormalizerF: 10,
  tournamentWeekPrecipDistanceNormalizerMm: 10,
  tournamentWeekTempDistanceNormalizerF: 15,
  windDistanceNormalizerMph: 4,
  conditioningDistanceWeight: 0.7,
  playabilityDistanceWeight: 0.3,
  tournamentWeekPrecipThresholdMm: 10,
  tournamentWeekTempThresholdF: 15,
  tournamentWeekWindThresholdMph: 4,
  archiveApiUrl: "https://archive-api.open-meteo.com/v1/archive",
} as const;

export type AnalogConfig = typeof ANALOG_CONFIG;
