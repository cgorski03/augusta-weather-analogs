import { createServerFn } from "@tanstack/react-start";
import { runAnalogBacktest } from "./runAnalogBacktest";
import type { TournamentId } from "#/lib/analog/types";

type RunAnalogBacktestInput = {
  tournamentId: TournamentId;
  targetYear: number;
};

function validateInput(input: unknown): RunAnalogBacktestInput {
  if (!input || typeof input !== "object") {
    throw new Error("Invalid backtest input.");
  }

  const candidate = input as Partial<RunAnalogBacktestInput>;

  if (
    candidate.tournamentId !== "valspar" &&
    candidate.tournamentId !== "houston" &&
    candidate.tournamentId !== "masters" &&
    candidate.tournamentId !== "travelers"
  ) {
    throw new Error("Invalid tournament selection.");
  }

  if (
    typeof candidate.targetYear !== "number" ||
    !Number.isInteger(candidate.targetYear)
  ) {
    throw new Error("Invalid target year selection.");
  }

  return {
    tournamentId: candidate.tournamentId,
    targetYear: candidate.targetYear,
  };
}

export const runAnalogBacktestRpc = createServerFn({ method: "POST" })
  .inputValidator(validateInput)
  .handler(async ({ data }) => {
    return runAnalogBacktest(data.tournamentId, data.targetYear);
  });
