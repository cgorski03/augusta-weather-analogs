import { describe, expect, it } from "vitest";
import {
  buildConditionsProfile,
  computeAnalogs,
  summarizeTournamentWeek,
} from "./engine";
import type { TournamentYearWeather } from "./types";

function buildTournamentYearWeather(
  year: number,
  prePrecipMm: number[],
  preTempF: number[],
  tournamentPrecipMm: number[],
  tournamentTempF: number[],
): TournamentYearWeather {
  return {
    tournament: "valspar",
    year,
    course: "Copperhead",
    latitude: 0,
    longitude: 0,
    startDate: "2025-03-20",
    preTournament: prePrecipMm.map((precipMm, index) => ({
      date: `2025-02-${String(index + 1).padStart(2, "0")}`,
      precipMm,
      tempHighF: preTempF[index] ?? 70,
      windSpeedMph: 10,
      daysOut: prePrecipMm.length - index,
    })),
    tournamentWeek: tournamentPrecipMm.map((precipMm, index) => ({
      date: `2025-03-${String(index + 20).padStart(2, "0")}`,
      precipMm,
      tempHighF: tournamentTempF[index] ?? 70,
      windSpeedMph: 10,
    })),
  };
}

describe("analog engine", () => {
  it("builds a weighted pre-tournament profile", () => {
    const target = buildTournamentYearWeather(
      2025,
      Array.from({ length: 30 }, () => 1),
      Array.from({ length: 30 }, () => 70),
      [0, 0, 0, 0],
      [70, 70, 70, 70],
    );

    expect(buildConditionsProfile(target)).toEqual({
      weightedPrecipMm: 43,
      weightedAvgTempF: 70,
    });
  });

  it("summarizes tournament week weather", () => {
    const target = buildTournamentYearWeather(
      2025,
      Array.from({ length: 30 }, () => 0),
      Array.from({ length: 30 }, () => 70),
      [1, 2, 3, 4],
      [70, 72, 74, 76],
    );

    expect(summarizeTournamentWeek(target)).toEqual({
      totalPrecipMm: 10,
      avgTempF: 73,
      avgWindMph: 10,
    });
  });

  it("penalizes wetter candidates more than drier candidates", () => {
    const target = buildTournamentYearWeather(
      2025,
      Array.from({ length: 30 }, () => 1),
      Array.from({ length: 30 }, () => 70),
      [0, 0, 0, 0],
      [70, 70, 70, 70],
    );
    const drierCandidate = buildTournamentYearWeather(
      2018,
      Array.from({ length: 30 }, () => 0.5),
      Array.from({ length: 30 }, () => 70),
      [0, 0, 0, 0],
      [70, 70, 70, 70],
    );
    const wetterCandidate = buildTournamentYearWeather(
      2019,
      Array.from({ length: 30 }, () => 1.5),
      Array.from({ length: 30 }, () => 70),
      [0, 0, 0, 0],
      [70, 70, 70, 70],
    );

    const result = computeAnalogs(target, [wetterCandidate, drierCandidate]);

    expect(result.analogs[0]?.year).toBe(2018);
    expect(result.analogs[1]?.year).toBe(2019);
    expect(result.analogs[0]?.distance).toBeLessThan(
      result.analogs[1]?.distance,
    );
  });

  it("filters candidates whose tournament week weather diverges too much", () => {
    const target = buildTournamentYearWeather(
      2025,
      Array.from({ length: 30 }, () => 1),
      Array.from({ length: 30 }, () => 70),
      [0, 0, 0, 0],
      [70, 70, 70, 70],
    );
    const validCandidate = buildTournamentYearWeather(
      2018,
      Array.from({ length: 30 }, () => 1),
      Array.from({ length: 30 }, () => 71),
      [2, 2, 2, 2],
      [72, 72, 72, 72],
    );
    const filteredCandidate = buildTournamentYearWeather(
      2019,
      Array.from({ length: 30 }, () => 1),
      Array.from({ length: 30 }, () => 71),
      [10, 10, 10, 10],
      [90, 90, 90, 90],
    );

    const result = computeAnalogs(target, [validCandidate, filteredCandidate]);

    expect(result.analogs).toHaveLength(1);
    expect(result.analogs[0]?.year).toBe(2018);
    expect(result.excludedAnalogs).toHaveLength(1);
    expect(result.excludedAnalogs[0]?.year).toBe(2019);
    expect(result.excludedAnalogs[0]?.exclusionReasons.length).toBeGreaterThan(
      0,
    );
  });
});
