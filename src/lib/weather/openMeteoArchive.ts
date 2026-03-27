import { addDays, differenceInCalendarDays } from 'date-fns'
import { fetchWeatherApi } from 'openmeteo'
import { ANALOG_CONFIG } from '#/lib/analog/constants'
import type { TournamentConfig, TournamentYearWeather, WeatherDay } from '#/lib/analog/types'

export async function fetchTournamentYearWeather(
  tournament: TournamentConfig,
  year: number,
  startDate: string,
) {
  const startDateValue = new Date(`${startDate}T00:00:00Z`)
  const preTournamentStartDate = formatDateOnly(
    addDays(startDateValue, -ANALOG_CONFIG.preTournamentWindowDays),
  )
  const tournamentEndDate = formatDateOnly(
    addDays(startDateValue, ANALOG_CONFIG.tournamentWeekDays - 1),
  )
  const responses = await fetchWeatherApi(ANALOG_CONFIG.archiveApiUrl, {
    latitude: [tournament.latitude],
    longitude: [tournament.longitude],
    start_date: preTournamentStartDate,
    end_date: tournamentEndDate,
    daily: ['precipitation_sum', 'temperature_2m_max'],
    temperature_unit: 'fahrenheit',
    precipitation_unit: 'mm',
    timezone: tournament.timezone,
  })

  const response = responses[0]
  const daily = response.daily()

  if (!daily) {
    throw new Error(
      `Open-Meteo did not return daily data for ${tournament.id} ${year}.`,
    )
  }

  const dates = buildDateRange(
    Number(daily.time()),
    Number(daily.timeEnd()),
    daily.interval(),
    response.utcOffsetSeconds(),
  )
  const precipValues = daily.variables(0)?.valuesArray()
  const tempValues = daily.variables(1)?.valuesArray()

  if (!precipValues || !tempValues) {
    throw new Error(
      `Open-Meteo daily variables were incomplete for ${tournament.id} ${year}.`,
    )
  }

  const weatherDays = dates.map<WeatherDay>((date, index) => ({
    date,
    precipMm: round(precipValues[index] ?? 0),
    tempHighF: round(tempValues[index] ?? 0),
  }))

  const preTournament = weatherDays
    .filter((day) => day.date < startDate)
    .map((day) => ({
      ...day,
      daysOut: differenceInCalendarDays(
        startDateValue,
        new Date(`${day.date}T00:00:00Z`),
      ),
    }))
    .sort((left, right) => right.daysOut - left.daysOut)

  const tournamentWeek = weatherDays.filter((day) => day.date >= startDate)

  if (preTournament.length !== ANALOG_CONFIG.preTournamentWindowDays) {
    throw new Error(
      `Expected ${ANALOG_CONFIG.preTournamentWindowDays} pre-tournament days for ${tournament.id} ${year}, received ${preTournament.length}.`,
    )
  }

  if (tournamentWeek.length !== ANALOG_CONFIG.tournamentWeekDays) {
    throw new Error(
      `Expected ${ANALOG_CONFIG.tournamentWeekDays} tournament days for ${tournament.id} ${year}, received ${tournamentWeek.length}.`,
    )
  }

  return {
    tournament: tournament.id,
    year,
    course: tournament.course,
    latitude: tournament.latitude,
    longitude: tournament.longitude,
    startDate,
    preTournament,
    tournamentWeek,
  } satisfies TournamentYearWeather
}

function buildDateRange(
  startUnixSeconds: number,
  endUnixSeconds: number,
  intervalSeconds: number,
  utcOffsetSeconds: number,
) {
  const length = (endUnixSeconds - startUnixSeconds) / intervalSeconds

  return Array.from({ length }, (_, index) => {
    const currentUnixSeconds = startUnixSeconds + index * intervalSeconds
    return new Date((currentUnixSeconds + utcOffsetSeconds) * 1000)
      .toISOString()
      .slice(0, 10)
  })
}

function round(value: number) {
  return Number(value.toFixed(1))
}

function formatDateOnly(date: Date) {
  return date.toISOString().slice(0, 10)
}
