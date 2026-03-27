export type TournamentId = 'valspar' | 'houston' | 'masters'

export interface TournamentYearConfig {
  year: number
  startDate: string
}

export interface TournamentConfig {
  id: TournamentId
  name: string
  course: string
  latitude: number
  longitude: number
  timezone: string
  years: TournamentYearConfig[]
}

export interface TournamentCatalog {
  tournaments: TournamentConfig[]
}

export interface WeatherDay {
  date: string
  precipMm: number
  tempHighF: number
}

export interface PreTournamentWeatherDay extends WeatherDay {
  daysOut: number
}

export interface TournamentYearWeather {
  tournament: TournamentId
  year: number
  course: string
  latitude: number
  longitude: number
  startDate: string
  preTournament: PreTournamentWeatherDay[]
  tournamentWeek: WeatherDay[]
}

export interface ConditionsProfile {
  weightedPrecipMm: number
  weightedAvgTempF: number
}

export interface TournamentWeekSummary {
  totalPrecipMm: number
  avgTempF: number
}

export interface TargetDiff {
  preWeightedPrecipMm: number
  preWeightedAvgTempF: number
  tournamentWeekPrecipMm: number
  tournamentWeekAvgTempF: number
}

export interface AnalogResult {
  year: number
  similarityScore: number
  distance: number
  preWeightedPrecipMm: number
  preWeightedAvgTempF: number
  tournamentWeekPrecipMm: number
  tournamentWeekAvgTempF: number
  targetDiff: TargetDiff
}

export interface BacktestResult {
  tournament: TournamentConfig
  targetYear: number
  targetProfile: ConditionsProfile
  targetTournamentWeek: TournamentWeekSummary
  analogs: AnalogResult[]
}
