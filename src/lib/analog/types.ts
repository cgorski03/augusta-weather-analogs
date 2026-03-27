export type TournamentId = "valspar" | "houston" | "masters" | "travelers";

export interface TournamentYearConfig {
  year: number;
  startDate: string;
}

export interface TournamentConfig {
  id: TournamentId;
  name: string;
  course: string;
  latitude: number;
  longitude: number;
  timezone: string;
  years: TournamentYearConfig[];
}

export interface TournamentCatalog {
  tournaments: TournamentConfig[];
}

export interface WeatherDay {
  date: string;
  precipMm: number;
  tempHighF: number;
  windSpeedMph: number;
}

export interface PreTournamentWeatherDay extends WeatherDay {
  daysOut: number;
}

export interface TournamentYearWeather {
  tournament: TournamentId;
  year: number;
  course: string;
  latitude: number;
  longitude: number;
  startDate: string;
  preTournament: PreTournamentWeatherDay[];
  tournamentWeek: WeatherDay[];
}

export interface ConditionsProfile {
  weightedPrecipMm: number;
  weightedAvgTempF: number;
}

export interface TournamentWeekSummary {
  totalPrecipMm: number;
  avgTempF: number;
  avgWindMph: number;
}

export interface TargetDiff {
  preWeightedPrecipMm: number;
  preWeightedAvgTempF: number;
  tournamentWeekPrecipMm: number;
  tournamentWeekAvgTempF: number;
  tournamentWeekAvgWindMph: number;
}

export interface AnalogResult {
  year: number;
  similarityScore: number;
  distance: number;
  conditioningDistance: number;
  playabilityDistance: number;
  preWeightedPrecipMm: number;
  preWeightedAvgTempF: number;
  tournamentWeekPrecipMm: number;
  tournamentWeekAvgTempF: number;
  tournamentWeekAvgWindMph: number;
  targetDiff: TargetDiff;
}

export interface ExcludedAnalogResult extends AnalogResult {
  exclusionReasons: string[];
}

export interface BacktestResult {
  tournament: TournamentConfig;
  targetYear: number;
  targetProfile: ConditionsProfile;
  targetTournamentWeek: TournamentWeekSummary;
  analogs: AnalogResult[];
  excludedAnalogs: ExcludedAnalogResult[];
}
