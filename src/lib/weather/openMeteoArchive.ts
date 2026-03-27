import { addDays, differenceInCalendarDays } from "date-fns";
import { fetchWeatherApi } from "openmeteo";
import { ANALOG_CONFIG } from "#/lib/analog/constants";
import type {
  TournamentConfig,
  TournamentYearWeather,
  WeatherDay,
} from "#/lib/analog/types";

export async function fetchTournamentYearWeather(
  tournament: TournamentConfig,
  year: number,
  startDate: string,
) {
  const startDateValue = new Date(`${startDate}T00:00:00Z`);
  const preTournamentStartDate = formatDateOnly(
    addDays(startDateValue, -ANALOG_CONFIG.preTournamentWindowDays),
  );
  const tournamentEndDate = formatDateOnly(
    addDays(startDateValue, ANALOG_CONFIG.tournamentWeekDays - 1),
  );
  const responses = await fetchWeatherApi(ANALOG_CONFIG.archiveApiUrl, {
    latitude: [tournament.latitude],
    longitude: [tournament.longitude],
    start_date: preTournamentStartDate,
    end_date: tournamentEndDate,
    daily: [
      "precipitation_sum",
      "temperature_2m_max",
      "wind_speed_10m_mean",
    ],
    temperature_unit: "fahrenheit",
    wind_speed_unit: "mph",
    precipitation_unit: "mm",
    timezone: tournament.timezone,
  });

  const response = responses[0];
  const daily = response.daily();

  if (!daily) {
    throw new Error(
      `Open-Meteo did not return daily data for ${tournament.id} ${year}.`,
    );
  }

  const precipValues = daily.variables(0)?.valuesArray();
  const tempValues = daily.variables(1)?.valuesArray();
  const windValues = daily.variables(2)?.valuesArray();

  if (!precipValues || !tempValues || !windValues) {
    throw new Error(
      `Open-Meteo daily variables were incomplete for ${tournament.id} ${year}.`,
    );
  }

  const dates = buildDateRange(preTournamentStartDate, precipValues.length);

  const weatherDays = dates.map<WeatherDay>((date, index) => ({
    date,
    precipMm: round(precipValues[index] ?? 0),
    tempHighF: round(tempValues[index] ?? 0),
    windSpeedMph: round(windValues[index] ?? 0),
  }));

  const expectedTotalDays =
    ANALOG_CONFIG.preTournamentWindowDays + ANALOG_CONFIG.tournamentWeekDays;

  if (weatherDays.length < expectedTotalDays) {
    throw new Error(
      `Expected at least ${expectedTotalDays} total weather days for ${tournament.id} ${year}, received ${weatherDays.length}.`,
    );
  }

  const trimmedWeatherDays = weatherDays.slice(0, expectedTotalDays);

  const preTournament = trimmedWeatherDays
    .slice(0, ANALOG_CONFIG.preTournamentWindowDays)
    .map((day) => ({
      ...day,
      daysOut: differenceInCalendarDays(
        startDateValue,
        new Date(`${day.date}T00:00:00Z`),
      ),
    }))
    .sort((left, right) => right.daysOut - left.daysOut);

  const tournamentWeek = trimmedWeatherDays.slice(
    ANALOG_CONFIG.preTournamentWindowDays,
  );

  if (preTournament.length !== ANALOG_CONFIG.preTournamentWindowDays) {
    throw new Error(
      `Expected ${ANALOG_CONFIG.preTournamentWindowDays} pre-tournament days for ${tournament.id} ${year}, received ${preTournament.length}.`,
    );
  }

  if (tournamentWeek.length !== ANALOG_CONFIG.tournamentWeekDays) {
    throw new Error(
      `Expected ${ANALOG_CONFIG.tournamentWeekDays} tournament days for ${tournament.id} ${year}, received ${tournamentWeek.length}.`,
    );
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
  } satisfies TournamentYearWeather;
}

function buildDateRange(startDate: string, length: number) {
  const startDateValue = new Date(`${startDate}T00:00:00Z`);

  return Array.from({ length }, (_, index) => {
    return formatDateOnly(addDays(startDateValue, index));
  });
}

function round(value: number) {
  return Number(value.toFixed(1));
}

function formatDateOnly(date: Date) {
  return date.toISOString().slice(0, 10);
}
