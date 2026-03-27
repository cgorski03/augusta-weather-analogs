export const ANALOG_CONFIG = {
  preTournamentWindowDays: 30,
  tournamentWeekDays: 4,
  recentWeightDays: 14,
  recentWeight: 2,
  earlyWeight: 1,
  wetterCandidatePenalty: 1.5,
  drierCandidatePenalty: 1,
  precipDistanceNormalizerMm: 40,
  tempDistanceNormalizerF: 10,
  tournamentWeekPrecipThresholdMm: 15,
  tournamentWeekTempThresholdF: 10,
  archiveApiUrl: "https://archive-api.open-meteo.com/v1/archive",
} as const;

export type AnalogConfig = typeof ANALOG_CONFIG;
